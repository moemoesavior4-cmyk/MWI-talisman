// ===================== SHARED MODE-AGNOSTIC TALISMAN ENGINE (TABS 1–5) =====================
// Driven by window.MODE_CONFIG (combat-config.js or skilling-config.js)

(function() {
  let CFG = null;
  let AFFIXES = [];
  let AFFIX_MAP = {};
  let TOTAL_BASE_WEIGHT = 0;
  let NUM_NORMAL = 0;
  let NUM_SPECIAL = 0;

  window.state = {
    stars: 4,
    priceMode: 'ask',
    sourceMode: 'auto',
    useArtisanTea: true,
    guzzlingLevel: 10,
    beltBase: 20,
    beltEnh: 0,
    buildPreset: '',
    prefMode: 'balanced',
    goal: 'g6normal',
    weights: {},
    ownedSpecials: [],
    current: [],
    newRoll: []
  };

  window.sim = {
    stars: 4,
    lines: [],
    pending: null,
    pickingLock: false,
    focusIds: [],
    ledger: {},
    log: [],
    rollSeq: 0
  };

  function getL(arr) {
    if (!arr) return '';
    if (typeof arr === 'string') return arr;
    return arr[window.getLangIdx()] || arr[0] || '';
  }

  window.getBuildLabel = function() {
    if (!CFG) return '';
    return CFG.getBuildLabel ? CFG.getBuildLabel(window.state) : getL(CFG.presets[window.state.buildPreset]?.label);
  };

  window.saveState = function() {
    if (!CFG) return;
    try {
      localStorage.setItem(CFG.storageKey, JSON.stringify(window.state));
      window.saveSharedSettings(window.state);
    } catch (e) {}
  };

  window.loadState = function() {
    if (!CFG) return;
    try {
      const raw = localStorage.getItem(CFG.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        Object.assign(window.state, parsed);
      }
      // Overlay shared settings (so changes in Combat reflect in Skilling & vice versa)
      const shared = window.loadSharedSettings();
      for (const k of window.SHARED_SETTING_KEYS) {
        if (shared[k] !== undefined) window.state[k] = shared[k];
      }
    } catch (e) {}
  };

  // ===================== MATH ENGINE =====================
  window.getEffWeight = function(affixId) {
    const a = AFFIX_MAP[affixId];
    if (!a) return 0;
    let w = Number(window.state.weights[affixId] || 0);
    if (a.special && window.state.ownedSpecials.includes(affixId)) {
      w = Math.round(w * 0.1);
    }
    return w;
  };

  window.scoreLines = function(lines, stars) {
    const active = lines.slice(0, stars);
    let totalScore = 0, gradeSum = 0, multSum = 0, goodCount = 0, sCount = 0, maxGrade = 0;
    const specials = [];
    for (const ln of active) {
      const w = window.getEffWeight(ln.id);
      const m = window.GRADE_MULT[ln.grade] || 1;
      totalScore += w * m;
      gradeSum += ln.grade;
      multSum += m;
      if (w >= 60) goodCount++;
      if (w >= 90) sCount++;
      if (ln.grade > maxGrade) maxGrade = ln.grade;
      const a = AFFIX_MAP[ln.id];
      if (a?.special && w >= 60) specials.push({ ...ln, affix: a, w });
    }
    return { totalScore, gradeSum, multSum, goodCount, sCount, maxGrade, specials, active };
  };

  window.calcFocusProbs = function(slots, k, lockedNormalCount = 0, lockedSpecialCount = 0, topT0Count = 4) {
    const baseW = TOTAL_BASE_WEIGHT - lockedNormalCount * 1.0 - lockedSpecialCount * 0.1;
    const totalW = baseW + 4 * k;
    const pSingleAny = (5 * k) / totalW;
    const pSingleT0 = (5 * Math.min(k, topT0Count)) / totalW;
    const avgMissDrop = (NUM_NORMAL - lockedNormalCount - k + (NUM_SPECIAL - lockedSpecialCount) * 0.1) > 0
      ? ((NUM_NORMAL - lockedNormalCount - k) * 1.0 + (NUM_SPECIAL - lockedSpecialCount) * 0.01) / Math.max(1, (NUM_NORMAL - lockedNormalCount - k) + (NUM_SPECIAL - lockedSpecialCount) * 0.1)
      : 0.985;

    let dp = { 0: 1 };
    for (let d = 0; d < slots; d++) {
      const next = {};
      for (const [hStr, prob] of Object.entries(dp)) {
        const h = Number(hStr);
        const misses = d - h;
        const remSel = Math.max(0, (k - h) * 5);
        const remUnsel = Math.max(0.1, (baseW - k) - misses * avgMissDrop);
        const pHit = remSel / (remSel + remUnsel);
        next[h + 1] = (next[h + 1] || 0) + prob * pHit;
        next[h] = (next[h] || 0) + prob * (1 - pHit);
      }
      dp = next;
    }
    const pAll = dp[slots] || 0;
    let pAtLeast3 = 0, pAtLeast2 = 0;
    for (let h = 3; h <= slots; h++) pAtLeast3 += (dp[h] || 0);
    for (let h = 2; h <= slots; h++) pAtLeast2 += (dp[h] || 0);
    return { totalW, pSingleAny, pSingleT0, pAll, pAtLeast3, pAtLeast2, dp };
  };

  window.computeOptimalFocus = function(lines, stars) {
    const active = lines.slice(0, stars);
    const locked = active.filter(l => l.locked);
    const unlocked = active.filter(l => !l.locked);
    const lockedIds = new Set(locked.map(l => l.id));
    const lockedNorm = locked.filter(l => !AFFIX_MAP[l.id]?.special).length;
    const lockedSpec = locked.filter(l => AFFIX_MAP[l.id]?.special).length;

    const candidates = AFFIXES
      .filter(a => !a.special && !lockedIds.has(a.id) && window.getEffWeight(a.id) >= 40)
      .sort((a, b) => window.getEffWeight(b.id) - window.getEffWeight(a.id));

    const maxK = Math.min(10, candidates.length);
    if (maxK === 0 || unlocked.length === 0) {
      return { bestK: 0, chosen: [], expectedScoreGain: 0, pAll: 0, pAtLeast3: 0, pAtLeast2: 0, pSingleAny: 0, pSingleT0: 0, unlockedCount: unlocked.length };
    }

    const unlockedMultSum = unlocked.reduce((s, l) => s + window.GRADE_MULT[l.grade], 0);
    const maxUnlockedGrade = Math.max(...unlocked.map(l => l.grade));
    const maxUnlockedMult = window.GRADE_MULT[maxUnlockedGrade];
    const t0Cnt = Math.min(5, candidates.filter(c => window.getEffWeight(c.id) >= 90).length || Math.min(4, candidates.length));

    let bestK = Math.min(8, maxK);
    let bestEv = -1;
    let bestMetrics = null;

    for (let k = 1; k <= maxK; k++) {
      const sel = candidates.slice(0, k);
      const selSet = new Set(sel.map(a => a.id));
      let totalW = 0, weightedScoreSum = 0;
      for (const a of AFFIXES) {
        if (lockedIds.has(a.id)) continue;
        const wDraw = selSet.has(a.id) ? 5 : a.w;
        totalW += wDraw;
        weightedScoreSum += wDraw * window.getEffWeight(a.id);
      }
      const evPerMult = weightedScoreSum / totalW;
      const probs = window.calcFocusProbs(unlocked.length, k, lockedNorm, lockedSpec, t0Cnt);
      const score = evPerMult * unlockedMultSum + (maxUnlockedGrade >= 5 ? probs.pSingleT0 * 40 * maxUnlockedMult : 0);
      if (score > bestEv) {
        bestEv = score;
        bestK = k;
        bestMetrics = { evPerMult, probs, sel };
      }
    }
    return {
      bestK,
      chosen: bestMetrics.sel,
      evUnlockedScore: bestMetrics.evPerMult * unlockedMultSum,
      pAll: bestMetrics.probs.pAll,
      pAtLeast3: bestMetrics.probs.pAtLeast3,
      pAtLeast2: bestMetrics.probs.pAtLeast2,
      pSingleAny: bestMetrics.probs.pSingleAny,
      pSingleT0: bestMetrics.probs.pSingleT0,
      unlockedCount: unlocked.length
    };
  };

  function calcSilentPeekScrap(costs, desiredSpCount = 1) {
    const cBasic = costs.basic_talisman_core.eff;
    const cAdv   = costs.advanced_talisman_core.eff;
    const cExp   = costs.expert_talisman_core.eff;
    const spN = Math.max(1, desiredSpCount);
    const pSp1 = (spN * 0.1) / TOTAL_BASE_WEIGHT;
    const sp1Tries = 1 / pSp1;
    const peekSpCost = sp1Tries * cBasic + 5 * cBasic + cAdv + cExp;

    const goodNormK = Math.max(3, AFFIXES.filter(a => !a.special && window.getEffWeight(a.id) >= 60).length);
    const p1 = goodNormK / TOTAL_BASE_WEIGHT;
    const p2 = (goodNormK - 1) / (TOTAL_BASE_WEIGHT - 1);
    const p3 = (goodNormK - 2) / (TOTAL_BASE_WEIGHT - 2);
    const e1 = cBasic / p1;
    const e2 = (e1 + 5 * cBasic) / p2;
    const ladder3Cost = (e2 + cAdv) / p3;

    return { sp1Tries, peekSpCost, ladder3Cost, goodNormK };
  }

  window.estimateCostToGoal = function(lines, stars, goal, costs) {
    const active = lines.slice(0, stars);
    const info = window.scoreLines(lines, stars);
    const cBasic = costs.basic_talisman_core.eff;
    const cAdv   = costs.advanced_talisman_core.eff;
    const cExp   = costs.expert_talisman_core.eff;
    const cResh  = costs.reshaping_orb.eff;
    const cRef   = costs.reforging_orb.eff;
    const cFoc   = costs.focus_orb.eff;
    const cExch  = costs.exchange_orb.eff;
    const cAtt   = costs.attunement_orb.eff;
    const cBind  = costs.binding_orb.eff;

    const upTo3 = (stars < 2 ? 5 * cBasic : 0) + (stars < 3 ? cAdv : 0);
    const upTo4 = upTo3 + (stars < 4 ? cExp : 0);

    if (goal === 'budget') {
      const hasGradeBase = info.maxGrade >= 4 || info.multSum >= 5.5;
      if (stars >= 3 && hasGradeBase && info.goodCount >= Math.min(3, stars) && info.totalScore >= (stars === 4 ? 500 : 380)) {
        return 0;
      }
      let cost = upTo3;
      const targetStars = Math.max(3, stars);
      if (!hasGradeBase) {
        const orbs = targetStars === 4 ? 10 : 14;
        cost += orbs * cResh + 3 * cFoc;
      } else {
        const foc = window.computeOptimalFocus(lines, stars);
        const p = targetStars === 4 ? Math.max(0.2, foc.pAtLeast3) : Math.max(0.2, foc.pAtLeast2);
        cost += (1 / p) * cFoc;
      }
      const peek = calcSilentPeekScrap(costs, 1);
      return Math.min(cost, peek.ladder3Cost);
    }

    if (goal === 'g6normal') {
      const g6Good = active.some(l => l.grade === 6 && window.getEffWeight(l.id) >= 85);
      if (stars === 4 && g6Good && info.goodCount >= 3 && info.totalScore >= 740) return 0;

      const hasG6 = active.some(l => l.grade === 6);
      const hasG5 = active.some(l => l.grade === 5);
      let cost = upTo4;

      if (hasG6) {
        const foc = window.computeOptimalFocus(lines, 4);
        const pGoodRoll = Math.max(0.14, foc.pSingleAny * (foc.pAtLeast2 || 0.45));
        const costFocus = (1 / pGoodRoll) * cFoc;
        const costExchange = (info.goodCount >= 3 && !g6Good) ? (4.0 * cExch) : Infinity;
        cost += Math.min(costFocus, costExchange);
      } else if (hasG5 && info.goodCount >= 3 && active.some(l => l.grade === 5 && window.getEffWeight(l.id) >= 90)) {
        const costAtt = (1 / 0.15) * cAtt;
        const costRef = (1 / (1 - Math.pow(62/63, 4))) * cRef + 4.5 * cFoc;
        cost += Math.min(costAtt, costRef);
      } else {
        cost += (1 / (1 - Math.pow(62/63, 4))) * cRef + 4.5 * cFoc;
      }
      return cost;
    }

    // Goal: g6special
    const valSp = info.specials.sort((a, b) => b.grade - a.grade || b.w - a.w)[0];
    if (stars === 4 && valSp && valSp.grade === 6 && info.goodCount >= 3 && info.totalScore >= 920) return 0;

    let cost = upTo4;
    if (!valSp) {
      const desiredSpCount = AFFIXES.filter(a => a.special && window.getEffWeight(a.id) >= 110).length || 1;
      const pSpPer4 = window.exactSpecialHitProb(desiredSpCount, 1.0, 4);
      const fishCost = (1 / Math.max(1e-6, pSpPer4)) * cResh;
      const peek = calcSilentPeekScrap(costs, desiredSpCount);
      const bestFishAndBase = Math.min(cost + fishCost, peek.peekSpCost);
      const routeB = cBind + (1 / (1 - Math.pow(62/63, 3))) * cRef + 4.0 * cExch + cBind;
      const finish3 = 6 * cRef + 4 * cFoc;
      return bestFishAndBase + routeB + finish3;
    }

    const finish3 = (info.goodCount >= 3 && info.multSum >= 9.0) ? 0 : (5 * cRef + 4 * cFoc);
    if (valSp.grade === 6) {
      const needLock = valSp.locked ? 0 : cBind;
      return cost + needLock + finish3;
    }

    const otherHasG6 = active.some(l => l.id !== valSp.id && l.grade === 6);
    if (otherHasG6) {
      return cost + 4.0 * cExch + cBind + finish3;
    }

    const steps = 6 - valSp.grade;
    const routeA = (steps / 0.15) * cAtt + (valSp.locked ? 0 : cBind);
    const routeB = (valSp.locked ? 0 : cBind) + (1 / (1 - Math.pow(62/63, 3))) * cRef + 4.0 * cExch + cBind;
    return cost + Math.min(routeA, routeB) + finish3;
  };

  function buildRecommendations(costs) {
    const { current, stars, goal } = window.state;
    const active = current.slice(0, stars);
    const info = window.scoreLines(current, stars);
    const valSp = info.specials.sort((a, b) => b.grade - a.grade || b.w - a.w)[0];
    const buildLabel = window.getBuildLabel();

    const cBasic = costs.basic_talisman_core.eff;
    const cAdv   = costs.advanced_talisman_core.eff;
    const cExp   = costs.expert_talisman_core.eff;
    const cResh  = costs.reshaping_orb.eff;
    const cRef   = costs.reforging_orb.eff;
    const cFoc   = costs.focus_orb.eff;
    const cMut   = costs.mutation_orb.eff;
    const cExch  = costs.exchange_orb.eff;
    const cAtt   = costs.attunement_orb.eff;
    const cBind  = costs.binding_orb.eff;

    const actions = [];
    const locked = active.find(l => l.locked);
    const unlocked = active.filter(l => !l.locked);
    const hasG6 = active.some(l => l.grade === 6);
    const hasG6Good = active.some(l => l.grade === 6 && window.getEffWeight(l.id) >= 85);
    const foc = window.computeOptimalFocus(current, stars);

    const remCost = window.estimateCostToGoal(current, stars, goal, costs);
    if (remCost === 0) {
      return {
        hero: {
          title: window.t('rec.doneTitle'),
          cost: window.t('rec.doneCost'),
          desc: window.t('rec.doneDesc')
        },
        actions: [{ name: window.t('rec.stopName'), unit: 0, tries: '—', total: 0, note: window.t('rec.stopNote') }],
        foc
      };
    }

    if (stars < 4) {
      const nextStar = stars + 1;
      const upCost = nextStar === 2 ? 5 * cBasic : (nextStar === 3 ? cAdv : cExp);
      const matName = nextStar === 2
        ? `5× ${window.tItem('basic_talisman_core')}`
        : (nextStar === 3 ? `1× ${window.tItem('advanced_talisman_core')}` : `1× ${window.tItem('expert_talisman_core')}`);
      actions.push({
        key: 'upgrade',
        name: window.t('rec.upStar', { s: nextStar, mat: matName }),
        unit: upCost,
        tries: window.t('rec.once'),
        total: upCost,
        priority: (stars < 3 || goal !== 'budget') ? 1 : 4,
        note: stars < 3 ? window.t('rec.upNoteLow') : window.t('rec.upNote3')
      });
    }

    if (valSp && goal === 'g6special') {
      const spName = window.tAffix(valSp.id);
      const otherHasG6 = active.some(l => l.id !== valSp.id && l.grade === 6);
      if (valSp.grade === 6 && !valSp.locked) {
        actions.push({
          key: 'lock_sp',
          name: window.t('rec.lockSp', { name: spName }),
          unit: cBind, tries: window.t('rec.oneOrb'), total: cBind, priority: 0,
          note: window.t('rec.lockSpNote')
        });
      } else if (valSp.grade < 6 && otherHasG6) {
        actions.push({
          key: 'exch_sp',
          name: window.t('rec.exchSp', { unlock: valSp.locked ? window.t('rec.unlockFirst') : '', name: spName }),
          unit: cExch, tries: window.t('rec.approxOrbs', { n: '4.0' }), total: 4.0 * cExch, priority: 0,
          note: window.t('rec.exchSpNote')
        });
      } else if (valSp.grade < 6) {
        const steps = 6 - valSp.grade;
        const routeATotal = (steps / 0.15) * cAtt + (valSp.locked ? 0 : cBind);
        const routeBTotal = (valSp.locked ? 0 : cBind) + 21.34 * cRef + 4.0 * cExch + cBind;
        const isEn = window.getLang() === 'en';
        actions.push({
          key: 'route_b',
          name: valSp.locked ? window.t('rec.routeBLocked') : window.t('rec.routeBOpen', { name: spName }),
          unit: valSp.locked ? cRef : cBind,
          tries: valSp.locked
            ? (isEn ? '~21.3 Ref + 4.0 Exch' : '21.3重鑄 + 4.0置換')
            : (isEn ? '1 Bind + 21.3 Ref + 4.0 Exch + 1 Bind' : '1鎖 + 21.3重鑄 + 4.0置換 + 1鎖'),
          total: routeBTotal,
          priority: routeBTotal <= routeATotal ? 0 : 2,
          note: routeBTotal < routeATotal
            ? window.t('rec.routeBNoteSave', { diff: window.fmtGold(routeATotal - routeBTotal) })
            : window.t('rec.routeBNoteMore', { diff: window.fmtGold(routeBTotal - routeATotal) })
        });
        actions.push({
          key: 'route_a',
          name: window.t('rec.routeA', { name: spName, g: valSp.grade }),
          unit: cAtt,
          tries: window.t('rec.approxOrbs', { n: (steps / 0.15).toFixed(1) }),
          total: routeATotal,
          priority: routeATotal < routeBTotal ? 0 : 3,
          note: window.t('rec.routeANote')
        });
      } else if (valSp.grade === 6 && valSp.locked) {
        const unlMaxG = Math.max(...unlocked.map(l => l.grade));
        const unlGoodCount = unlocked.filter(l => window.getEffWeight(l.id) >= 60).length;
        if (unlMaxG >= 4 || unlocked.reduce((s,l)=>s+window.GRADE_MULT[l.grade],0) >= 5.5) {
          const tries = 1 / Math.max(0.13, foc.pAll || 0.13);
          actions.push({
            key: 'focus_3',
            name: window.t('rec.focus3', { u: unlocked.length }),
            unit: cFoc, tries: window.t('rec.approxOrbs', { n: Math.min(tries, 8).toFixed(1) }), total: Math.min(tries, 8) * cFoc, priority: 1,
            note: window.t('rec.focus3Note', { build: buildLabel })
          });
        }
        actions.push({
          key: 'reforge_3',
          name: window.t('rec.reforge3', { u: unlocked.length }),
          unit: cRef, tries: window.t('rec.approxOrbs', { n: '6~10' }), total: 8 * cRef, priority: unlMaxG < 4 ? 1 : 3,
          note: window.t('rec.reforge3Note')
        });
        if (unlGoodCount === 1 && unlocked.length === 3) {
          actions.push({
            key: 'mutate_2',
            name: window.t('rec.mutate2'),
            unit: cMut, tries: window.t('rec.approxOrbs', { n: '3~6' }), total: 4.5 * cMut, priority: 2,
            note: window.t('rec.mutate2Note')
          });
        }
      }
    } else {
      if (goal === 'g6special' && !valSp) {
        const desiredSpCount = AFFIXES.filter(a => a.special && window.getEffWeight(a.id) >= 110).length || 1;
        const pSp = window.exactSpecialHitProb(desiredSpCount, 1.0, stars);
        const tries = 1 / Math.max(1e-6, pSp);
        const pSp4 = window.exactSpecialHitProb(desiredSpCount, 1.0, 4);
        const upTo4Here = (stars < 2 ? 5 * cBasic : 0) + (stars < 3 ? cAdv : 0) + (stars < 4 ? cExp : 0);
        const orbSp4Total = upTo4Here + (1 / Math.max(1e-6, pSp4)) * cResh;
        const peek = calcSilentPeekScrap(costs, desiredSpCount);
        const peekWins = peek.peekSpCost < orbSp4Total;
        if (peekWins) {
          actions.forEach(a => { if (a.key === 'upgrade') a.priority = 4; });
          actions.push({
            key: 'peek_scrap_sp',
            name: window.t('rec.peekSp', { build: buildLabel }),
            unit: cBasic, tries: window.t('rec.approxOrbs', { n: peek.sp1Tries.toFixed(0) }), total: peek.peekSpCost, priority: 0,
            note: window.t('rec.peekSpNote', { saved: window.fmtGold(orbSp4Total - peek.peekSpCost) })
          });
        }
        actions.push({
          key: 'fish_sp',
          name: window.t('rec.fishSp', { build: buildLabel, best: peekWins ? '' : window.t('rec.fishSpBest') }),
          unit: cResh, tries: window.t('rec.approxOrbs', { n: tries.toFixed(0) }), total: tries * cResh, priority: peekWins ? 2 : (stars === 4 ? 0 : 2),
          note: window.t('rec.fishSpNote', { perLine: window.fmtGold(cResh / stars), core: window.fmtGold(cBasic) })
        });
      }

      if (goal === 'budget') {
        const hasDecentGrades = info.maxGrade >= 4 || info.multSum >= 5.5;
        const upTo3Here = (stars < 2 ? 5 * cBasic : 0) + (stars < 3 ? cAdv : 0);
        const orbBudgetTotal = !hasDecentGrades
          ? (upTo3Here + (stars === 4 ? 10 : 14) * cResh + 3 * cFoc)
          : (upTo3Here + (1 / (stars === 4 ? Math.max(0.25, foc.pAtLeast3) : Math.max(0.25, foc.pAtLeast2))) * cFoc);
        const peek = calcSilentPeekScrap(costs, 1);
        if (peek.ladder3Cost < orbBudgetTotal) {
          actions.forEach(a => { if (a.key === 'upgrade') a.priority = 4; });
          actions.push({
            key: 'ladder_scrap_3',
            name: window.t('rec.ladder3'),
            unit: cBasic, tries: '—', total: peek.ladder3Cost, priority: 0,
            note: window.t('rec.ladder3Note', { saved: window.fmtGold(orbBudgetTotal - peek.ladder3Cost) })
          });
        }
        if (!hasDecentGrades) {
          const tries = stars === 4 ? 10 : 14;
          actions.push({
            key: 'reshape_grade',
            name: window.t('rec.reshapeGrade'),
            unit: cResh, tries: window.t('rec.approxOrbs', { n: tries }), total: tries * cResh, priority: 1,
            note: window.t('rec.reshapeNote')
          });
        } else {
          const p = stars === 4 ? Math.max(0.25, foc.pAtLeast3) : Math.max(0.25, foc.pAtLeast2);
          const tries = 1 / p;
          actions.push({
            key: 'focus_budget',
            name: window.t('rec.focusBudget', { k: foc.bestK, build: buildLabel }),
            unit: cFoc, tries: window.t('rec.approxOrbs', { n: tries.toFixed(1) }), total: tries * cFoc, priority: 1,
            note: window.t('rec.focusBudNote', { build: buildLabel })
          });
        }
      }

      if (goal === 'g6normal') {
        if (hasG6 && !hasG6Good) {
          const pGood = Math.max(0.15, foc.pSingleAny * (foc.pAtLeast2 || 0.45));
          const triesFoc = 1 / pGood;
          actions.push({
            key: 'focus_g6',
            name: window.t('rec.focusG6', { k: foc.bestK, build: buildLabel }),
            unit: cFoc, tries: window.t('rec.approxOrbs', { n: triesFoc.toFixed(1) }), total: triesFoc * cFoc, priority: 0,
            note: window.t('rec.focusG6Note', { bind: window.fmtGold(cBind) })
          });
          if (info.goodCount >= 3) {
            actions.push({
              key: 'exch_g6',
              name: window.t('rec.exchG6', { build: buildLabel }),
              unit: cExch, tries: window.t('rec.approxOrbs', { n: '1.5~2' }), total: 1.8 * cExch, priority: 0,
              note: window.t('rec.exchG6Note')
            });
          }
        } else if (hasG6 && hasG6Good) {
          const isG6Locked = locked && locked.grade === 6 && window.getEffWeight(locked.id) >= 85;
          const pTarget = isG6Locked ? Math.max(0.13, foc.pAll || 0.13) : Math.max(0.15, foc.pAtLeast3 || 0.2);
          const triesFoc = 1 / pTarget;
          actions.push({
            key: 'focus_more',
            name: isG6Locked
              ? window.t('rec.focusMoreLock', { u: unlocked.length, k: foc.bestK })
              : window.t('rec.focusMoreOpen'),
            unit: cFoc, tries: window.t('rec.approxOrbs', { n: triesFoc.toFixed(1) }), total: triesFoc * cFoc, priority: 1,
            note: isG6Locked
              ? window.t('rec.focusLockNote', { u: unlocked.length, build: buildLabel })
              : window.t('rec.focusOpenNote', { bind: window.fmtGold(cBind), ratio: (cBind / cFoc).toFixed(1) })
          });
          if (!locked && info.goodCount >= 2) {
            actions.push({
              key: 'mut_keep',
              name: window.t('rec.mutKeep'),
              unit: cMut, tries: window.t('rec.approxOrbs', { n: '3~5' }), total: 4 * cMut, priority: 2,
              note: window.t('rec.mutKeepNote')
            });
          }
        } else {
          const triesRef = 1 / (1 - Math.pow(62/63, Math.max(1, unlocked.length)));
          actions.push({
            key: 'reforge_g6',
            name: window.t('rec.reforgeG6'),
            unit: cRef, tries: window.t('rec.approxOrbs', { n: triesRef.toFixed(1) }), total: triesRef * cRef, priority: stars === 4 ? 0 : 2,
            note: window.t('rec.reforgeG6Note')
          });
          const g5Good = active.find(l => l.grade === 5 && window.getEffWeight(l.id) >= 90);
          if (g5Good && info.goodCount >= 3) {
            actions.push({
              key: 'attune_g5',
              name: window.t('rec.attuneG5', { name: window.tAffix(g5Good.id) }),
              unit: cAtt, tries: window.t('rec.approxOrbs', { n: '6.7' }), total: 6.67 * cAtt, priority: 2,
              note: window.t('rec.attuneG5Note')
            });
          }
        }
      }
    }

    actions.sort((a, b) => (a.priority - b.priority) || (a.total - b.total));
    const best = actions[0];
    return {
      hero: {
        title: window.t('rec.heroTitle', { name: best.name }),
        cost: window.t('rec.heroCost', { unit: window.fmtGold(best.unit), tries: best.tries, total: window.fmtGold(best.total) }),
        desc: best.note
      },
      actions,
      foc
    };
  }

  // ===================== RENDER HELPERS =====================
  window.buildAffixSelectHTML = function(selectedId, includeEmpty = false) {
    const groups = {};
    for (const a of AFFIXES) {
      if (!groups[a.groupKey]) groups[a.groupKey] = [];
      groups[a.groupKey].push(a);
    }
    let html = includeEmpty ? `<option value="">${window.t('sk6.emptyOpt')}</option>` : '';
    for (const [gKey, list] of Object.entries(groups)) {
      const gName = getL(CFG.groupLabels[gKey]) || gKey;
      html += `<optgroup label="${gName}">`;
      for (const a of list) {
        const sel = a.id === selectedId ? ' selected' : '';
        const w = window.getEffWeight(a.id);
        const badge = w >= 90 ? ' ★' : (w >= 60 ? ' •' : '');
        html += `<option value="${a.id}"${sel}>${window.tAffix(a.id)}${badge}</option>`;
      }
      html += '</optgroup>';
    }
    return html;
  };

  window.formatAffixVal = function(affixId, grade, beltPowerPctOverride) {
    const a = AFFIX_MAP[affixId];
    if (!a) return '';
    const bpPct = beltPowerPctOverride !== undefined ? beltPowerPctOverride : window.getBeltPowerPct();
    const bp = 1 + bpPct / 100;
    const val = a.g1 * window.GRADE_MULT[grade] * bp;
    const fixed = val < 1 ? val.toFixed(2) : (Number.isInteger(val) ? val : val.toFixed(2).replace(/\.?0+$/, ''));
    return `${a.sign}${fixed}${a.unit}`;
  };

  function renderLinesEditor(containerId, arr, isNewRoll) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const lockedIdx = window.state.current.findIndex((l, idx) => idx < window.state.stars && l.locked);
    const bpText = window.getBeltPowerPct().toFixed(2).replace(/\.?0+$/, '');
    let html = '';
    for (let i = 0; i < 4; i++) {
      const ln = arr[i];
      const disabled = i >= window.state.stars;
      const a = AFFIX_MAP[ln.id];
      const isLocked = isNewRoll ? (i === lockedIdx) : ln.locked;
      const rowCls = ['affix-row', disabled ? 'disabled' : '', isLocked ? 'locked' : '', a?.special ? 'special' : ''].join(' ');
      html += `
        <div class="${rowCls}">
          <div class="line-idx">#${i + 1}</div>
          <select data-target="${isNewRoll ? 'new' : 'cur'}" data-idx="${i}" data-field="id" ${isNewRoll && isLocked ? 'disabled' : ''}>
            ${window.buildAffixSelectHTML(ln.id)}
          </select>
          <select data-target="${isNewRoll ? 'new' : 'cur'}" data-idx="${i}" data-field="grade" ${isNewRoll && isLocked ? 'disabled' : ''}>
            ${[1,2,3,4,5,6].map(g => `<option value="${g}"${ln.grade===g?' selected':''}>G${g} (${window.GRADE_MULT[g]}x)</option>`).join('')}
          </select>
          ${isNewRoll
            ? `<div style="text-align:center;font-size:0.78rem;color:${isLocked?'var(--gold)':'var(--muted)'};">${isLocked ? window.t('t1.lockBtnLocked') : window.t('t1.newLineTag')}</div>`
            : `<button class="lock-btn ${ln.locked?'active':''}" data-lock="${i}">${ln.locked ? window.t('t1.lockBtnLocked') : window.t('t1.lockBtnOpen')}</button>`
          }
          <div class="affix-val" title="${window.t('t1.valTitle', { pct: bpText })}">${window.formatAffixVal(ln.id, ln.grade)}</div>
        </div>`;
    }
    el.innerHTML = html;

    el.querySelectorAll('select').forEach(sel => {
      sel.addEventListener('change', e => {
        const target = e.target.dataset.target === 'new' ? window.state.newRoll : window.state.current;
        const idx = Number(e.target.dataset.idx);
        const field = e.target.dataset.field;
        target[idx][field] = field === 'grade' ? Number(e.target.value) : e.target.value;
        if (e.target.dataset.target === 'cur' && window.state.current[idx].locked) {
          window.state.newRoll[idx] = { ...window.state.current[idx] };
        }
        window.saveState();
        window.renderAll();
      });
    });

    if (!isNewRoll) {
      el.querySelectorAll('[data-lock]').forEach(btn => {
        btn.addEventListener('click', e => {
          const idx = Number(e.target.dataset.lock);
          const willLock = !window.state.current[idx].locked;
          window.state.current.forEach((l, j) => { l.locked = (j === idx) ? willLock : false; });
          if (willLock) window.state.newRoll[idx] = { ...window.state.current[idx] };
          window.saveState();
          window.renderAll();
        });
      });
    }
  }

  function renderOwnedSpecialCheckboxes() {
    const wrap = document.getElementById('ownedSpecialsGrid');
    if (!wrap) return;
    const specials = AFFIXES.filter(a => a.special);
    wrap.innerHTML = specials.map(a => `
      <label title="${window.tAffixDesc(a.id)}">
        <input type="checkbox" class="owned-sp" value="${a.id}" ${window.state.ownedSpecials.includes(a.id) ? 'checked' : ''} />
        ${window.t('t1.ownedPrefix', { name: window.tAffix(a.id) })}
      </label>`).join('');
    wrap.querySelectorAll('.owned-sp').forEach(cb => {
      cb.addEventListener('change', () => {
        window.state.ownedSpecials = Array.from(wrap.querySelectorAll('.owned-sp:checked')).map(x => x.value);
        window.saveState();
        window.renderAll();
      });
    });
  }

  function renderAdvisor(costs) {
    const info = window.scoreLines(window.state.current, window.state.stars);
    document.getElementById('kpiScore').textContent = Math.round(info.totalScore);
    document.getElementById('kpiGradeSum').textContent = `${info.multSum.toFixed(1)}x (${window.t('t1.maxG', { g: info.maxGrade })})`;

    let tierKey = 't1.tier0', tierColor = 'var(--muted)';
    if (info.totalScore >= 1000) { tierKey = 't1.tier4'; tierColor = 'var(--fire)'; }
    else if (info.totalScore >= 760) { tierKey = 't1.tier3'; tierColor = 'var(--purple)'; }
    else if (info.totalScore >= 520) { tierKey = 't1.tier2'; tierColor = 'var(--accent)'; }
    else if (info.totalScore >= 320) { tierKey = 't1.tier1'; tierColor = 'var(--green)'; }
    const kpiT = document.getElementById('kpiTier');
    kpiT.textContent = window.t(tierKey);
    kpiT.style.color = tierColor;

    let banners = '';
    const active = window.state.current.slice(0, window.state.stars);
    const seen = new Set();
    let dup = false;
    for (const l of active) { if (seen.has(l.id)) dup = true; seen.add(l.id); }
    if (dup) banners += `<div class="banner warn">${window.t('t1.dupWarn')}</div>`;
    if (info.specials.length > 0) {
      const names = info.specials.map(s => `${window.tAffix(s.id)} G${s.grade}`).join('、');
      banners += `<div class="banner purple">${window.t('t1.spWarn', { names })}</div>`;
    }
    if (window.state.sourceMode === 'market' && costs.focus_orb.mktAsk > costs.focus_orb.craft * 1.4) {
      banners += `<div class="banner danger">${window.t('t1.focusMktWarn', { ask: window.fmtGold(costs.focus_orb.mktAsk), craft: window.fmtGold(costs.focus_orb.craft) })}</div>`;
    }
    document.getElementById('guardBanners').innerHTML = banners;

    const rec = buildRecommendations(costs);
    document.getElementById('heroRec').innerHTML = `
      <div class="rec-hero">
        <div class="rec-title">${rec.hero.title}</div>
        <div class="rec-cost">${rec.hero.cost}</div>
        <div class="rec-desc">${rec.hero.desc}</div>
      </div>`;

    document.getElementById('actionTableBody').innerHTML = rec.actions.map((a, idx) => `
      <tr>
        <td>
          ${idx === 0 ? `<span class="tag best">${window.t('t1.tagRec')}</span> ` : ''}<strong>${a.name}</strong>
          <div class="small-note">${a.note}</div>
        </td>
        <td class="num">${window.fmtGold(a.unit)}</td>
        <td class="num">${a.tries}</td>
        <td class="num" style="color:${idx===0?'var(--gold)':'var(--text)'};font-weight:700;">${window.fmtGold(a.total)}</td>
      </tr>`).join('');

    const foc = rec.foc;
    if (foc.bestK > 0) {
      const chips = foc.chosen.map(a => {
        const sCls = window.getEffWeight(a.id) >= 95 ? 'chip s' : 'chip';
        return `<span class="${sCls}">${window.tAffix(a.id)} (${window.getEffWeight(a.id)})</span>`;
      }).join('');
      const focusTitle = foc.bestK < 10
        ? window.t('t1.focusPickLess', { k: foc.bestK })
        : window.t('t1.focusPick10', { k: foc.bestK });
      const triesStr = (1 / Math.max(0.001, foc.pAll)).toFixed(1);
      const costStr = window.fmtGold(costs.focus_orb.eff / Math.max(0.001, foc.pAll));
      document.getElementById('focusAdviceBox').innerHTML = `
        <div>${focusTitle}</div>
        <div class="chip-list">${chips}</div>
        <div style="margin-top:8px;">
          ${window.t('t1.focusStats', { p1: (foc.pSingleAny*100).toFixed(1), u: foc.unlockedCount, pAll: (foc.pAll*100).toFixed(1), tries: triesStr, cost: costStr })}
          ${foc.unlockedCount >= 3 ? window.t('t1.focusAtLeast3', { p3: (foc.pAtLeast3*100).toFixed(1) }) : ''}
        </div>`;
    } else {
      document.getElementById('focusAdviceBox').textContent = window.t('t1.focusNone');
    }

    renderCompare(costs);
  }

  function renderCompare(costs) {
    const oldInfo = window.scoreLines(window.state.current, window.state.stars);
    const newInfo = window.scoreLines(window.state.newRoll, window.state.stars);
    const oldRem = window.estimateCostToGoal(window.state.current, window.state.stars, window.state.goal, costs);
    const newRem = window.estimateCostToGoal(window.state.newRoll, window.state.stars, window.state.goal, costs);
    const costSaved = oldRem - newRem;
    const scoreDiff = newInfo.totalScore - oldInfo.totalScore;

    let verdictCls = 'verdict-tie';
    let verdictTitle = window.t('t1.verdictTie');
    let takeNew = false;

    if (costSaved > costs.reshaping_orb.eff * 0.5) {
      verdictCls = 'verdict-new';
      verdictTitle = window.t('t1.verdictNewCost', { saved: window.fmtGold(costSaved) });
      takeNew = true;
    } else if (costSaved < -costs.reshaping_orb.eff * 0.5) {
      verdictCls = 'verdict-old';
      verdictTitle = window.t('t1.verdictOldCost', { saved: window.fmtGold(-costSaved) });
    } else if (scoreDiff > 15) {
      verdictCls = 'verdict-new';
      verdictTitle = window.t('t1.verdictNewPts', { diff: Math.round(scoreDiff) });
      takeNew = true;
    } else if (scoreDiff < -15) {
      verdictCls = 'verdict-old';
      verdictTitle = window.t('t1.verdictOldPts', { diff: Math.round(-scoreDiff) });
    }

    const pts = window.t('t1.pts');
    document.getElementById('compareVerdict').innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
        <div class="kpi">
          <div class="k">${window.t('t1.oldLabel')}</div>
          <div class="v">${Math.round(oldInfo.totalScore)} ${pts} <span style="font-size:0.85rem;color:var(--muted);">/ ${window.fmtGold(oldRem)}</span></div>
        </div>
        <div class="kpi">
          <div class="k">${window.t('t1.newLabel')}</div>
          <div class="v" style="color:${takeNew?'var(--green)':'var(--text)'};">${Math.round(newInfo.totalScore)} ${pts} <span style="font-size:0.85rem;color:var(--muted);">/ ${window.fmtGold(newRem)}</span></div>
        </div>
      </div>
      <div class="verdict-box ${verdictCls}">
        ${verdictTitle}
        ${takeNew ? `<div style="margin-top:8px;"><button class="green sm" onclick="applyNewRoll()">${window.t('t1.applyNewBtn')}</button></div>` : ''}
      </div>`;
  }

  function renderMarketTab(costs) {
    const c3 = 6 * costs.basic_talisman_core.eff + costs.advanced_talisman_core.eff;
    const c4 = c3 + costs.expert_talisman_core.eff;
    document.getElementById('core4Summary').textContent = window.t('t2.coreSummary', { c3: window.fmtGold(c3), c4: window.fmtGold(c4) });

    const dc = window.getDrinkConcentration();
    const artRed = window.getArtisanReduction();
    const artFactor = 1 - artRed;
    const pouchLabel = window.state.guzzlingLevel < 0
      ? window.t('t2.pouchNone')
      : window.t('t2.pouchLv', { name: window.tItem('guzzling_pouch'), lv: window.state.guzzlingLevel, dc: (dc*100).toFixed(2).replace(/\.00$/, '') });
    const bannerEl = document.getElementById('craftSetupBanner');
    bannerEl.className = window.state.useArtisanTea ? 'banner good' : 'banner warn';
    bannerEl.innerHTML = window.state.useArtisanTea
      ? window.t('t2.teaOnBanner', { pouch: pouchLabel, red: (artRed*100).toFixed(2) })
      : window.t('t2.teaOffBanner');

    const noneTxt = window.t('t2.none');
    document.getElementById('costTableBody').innerHTML = window.RECIPES.map(r => {
      const c = costs[r.id];
      const parts = Object.entries(r.mats).map(([k, q]) => {
        const effQ = q * artFactor;
        const qStr = artRed > 0 ? (effQ < 10 ? effQ.toFixed(2).replace(/\.?0+$/,'') : effQ.toFixed(1).replace(/\.0$/,'')) : String(q);
        return `${qStr}×${window.tItem(k)}`;
      });
      const baseStr = r.base ? ` ＋ <span style="color:var(--gold);">${window.t('t2.upgradeFrom', { item: window.tItem(r.base) })}</span>` : '';
      const diff = c.mkt < Infinity ? Math.abs(c.mkt - c.craft) : 0;
      const badge = c.bestSrc === 'market'
        ? `<span class="tag buy">${window.t('t2.buyMkt')}</span>${diff > 2e6 ? ` <span class="small-note">${window.t('t2.saveAmt', { amt: window.fmtGold(diff) })}</span>` : ''}`
        : (c.mktAsk === Infinity
            ? `<span class="tag hot">${window.t('t2.mustCraft')}</span> <span class="small-note">${window.t('t2.noStock')}</span>`
            : `<span class="tag craft">${window.t('t2.doCraft')}</span>${diff > 2e6 ? ` <span class="small-note">${window.t('t2.saveAmt', { amt: window.fmtGold(diff) })}</span>` : ''}`);
      return `
        <tr>
          <td><strong>${window.tItem(r.id)}</strong> <span class="small-note">Lv.${r.lv}</span></td>
          <td><div class="recipe-text">${parts.join(' + ')}${baseStr}</div></td>
          <td class="num">${window.fmtGold(c.craft)}</td>
          <td class="num">${c.mktAsk < Infinity ? window.fmtGold(c.mktAsk) : noneTxt} / ${c.mktBid < Infinity ? window.fmtGold(c.mktBid) : noneTxt}</td>
          <td class="num" style="font-weight:700;color:var(--gold);">${window.fmtGold(c.eff)}</td>
          <td>${badge}</td>
        </tr>`;
    }).join('');

    const beltRows = [
      { id: 'talisman_belt', enh: 0,  slots: 1, pow: '10',   req: 1000 },
      { id: 'dragon_belt',   enh: 0,  slots: 2, pow: '15',   req: 1250 },
      { id: 'dragon_belt',   enh: 5,  slots: 2, pow: '16.8', req: 0 },
      { id: 'orions_belt',   enh: 0,  slots: 3, pow: '20',   req: 1500 },
      { id: 'orions_belt',   enh: 5,  slots: 3, pow: '22.4', req: 0 },
      { id: 'orions_belt',   enh: 10, slots: 3, pow: '25.8', req: 0 },
    ];
    document.getElementById('beltTableBody').innerHTML = beltRows.map(b => {
      const it = window.getEnhMarketEntry(b.id, b.enh) || { a: -1, b: -1 };
      const reqStr = b.req ? window.t('t2.beltReq', { lv: b.req }) : '';
      return `<tr>
        <td><strong>${window.tItem(b.id)} +${b.enh}</strong></td>
        <td class="small-note">${window.t('t2.beltInfo', { slots: b.slots, pow: b.pow, req: reqStr })}</td>
        <td class="num">${it.a > 0 ? window.fmtGold(it.a) : noneTxt}</td>
        <td class="num">${it.b > 0 ? window.fmtGold(it.b) : noneTxt}</td>
      </tr>`;
    }).join('');

    document.getElementById('runeTableBody').innerHTML = window.RUNES.map(id => {
      const it = window.marketData.items[id] || { a: -1, b: -1 };
      return `<tr>
        <td>${window.tItem(id)}</td>
        <td class="num">${window.fmtGold(it.a)}</td>
        <td class="num">${window.fmtGold(it.b)}</td>
        <td class="num" style="color:var(--accent);font-weight:600;">${window.fmtGold(window.getRawPrice(id))}</td>
      </tr>`;
    }).join('');
  }

  function renderPlannerTab(costs) {
    const cAtt = costs.attunement_orb.eff;
    const cBind = costs.binding_orb.eff;
    const cRef = costs.reforging_orb.eff;
    const cExch = costs.exchange_orb.eff;
    const cFoc = costs.focus_orb.eff;

    const subEl = document.getElementById('plannerFocusSub');
    if (subEl) {
      subEl.innerHTML = window.t('t3.focusSub', { n: AFFIXES.length, w: TOTAL_BASE_WEIGHT.toFixed(1), t0: CFG.plannerT0Count || 4 });
    }

    const routeB = cBind + (1 / (1 - Math.pow(62/63, 3))) * cRef + 4.0 * cExch + cBind;
    const isEn = window.getLang() === 'en';
    let rHtml = '';
    for (let g = 1; g <= 5; g++) {
      const steps = 6 - g;
      const routeA = (steps / 0.15) * cAtt + cBind;
      const aWins = routeA < routeB;
      const saved = Math.abs(routeA - routeB);
      const stepNote = isEn ? `${(steps/0.15).toFixed(1)} Att + 1 Bind` : `${(steps/0.15).toFixed(1)}調諧+1鎖`;
      rHtml += `
        <tr>
          <td><span class="grade-badge g${g}">G${g}</span> → <span class="grade-badge g6">G6</span></td>
          <td class="num" style="${aWins?'color:var(--green);font-weight:700;':''}">${window.fmtGold(routeA)} <span class="small-note">(${stepNote})</span></td>
          <td class="num" style="${!aWins?'color:var(--green);font-weight:700;':''}">${window.fmtGold(routeB)}</td>
          <td class="num" style="color:var(--gold);font-weight:700;">${window.fmtGold(saved)}</td>
          <td>${aWins ? `<span class="tag buy">${window.t('t3.routeAWin')}</span>` : `<span class="tag hot">${window.t('t3.routeBWin')}</span>`}</td>
        </tr>`;
    }
    document.getElementById('routeCompareBody').innerHTML = rHtml;

    const t0Cnt = CFG.plannerT0Count || 4;
    const sweetK = CFG.plannerSweetK || 8;
    let fHtml = '';
    for (let k = 1; k <= 10; k++) {
      const p = window.calcFocusProbs(4, k, 0, 0, t0Cnt);
      const expAll = cFoc / Math.max(1e-6, p.pAll);
      const hi = (k >= sweetK - 2 && k <= sweetK) ? 'style="background:rgba(96,165,250,0.08);"' : '';
      fHtml += `
        <tr ${hi}>
          <td><strong>${window.t('t3.pickK', { k })}</strong>${k===t0Cnt ? ` <span class="tag hot">${window.t('t3.tagSnipe')}</span>` : ''}${k===sweetK ? ` <span class="tag best">${window.t('t3.tagSweet')}</span>` : ''}</td>
          <td class="num">${p.totalW.toFixed(1)}</td>
          <td class="num" style="color:${k<=t0Cnt+1?'var(--green)':'var(--muted)'};font-weight:600;">${(p.pSingleT0*100).toFixed(1)}%</td>
          <td class="num">${(p.pSingleAny*100).toFixed(1)}%</td>
          <td class="num">${(p.pAtLeast3*100).toFixed(1)}%</td>
          <td class="num">${(p.pAll*100).toFixed(1)}% <span class="small-note">(${window.fmtGold(expAll)})</span></td>
        </tr>`;
    }
    document.getElementById('focusSimBody').innerHTML = fHtml;
  }

  // ===================== TAB 4: EXACT ODDS (GENERALIZED DP) =====================
  window.exactSpecialHitProb = function(m, pGrade, lines = 4) {
    if (m <= 0 || pGrade <= 0) return 0;
    let dp = { '0,0,0': 1.0 };
    let win = 0.0;
    for (let step = 0; step < lines; step++) {
      const next = {};
      for (const [key, prob] of Object.entries(dp)) {
        const [nNorm, nOth, nTgt] = key.split(',').map(Number);
        const remNorm = NUM_NORMAL - nNorm;
        const remOth  = (NUM_SPECIAL - m) - nOth;
        const remTgt  = m - nTgt;
        const remW = remNorm * 1.0 + (remOth + remTgt) * 0.1;
        if (remW <= 0) continue;
        if (remNorm > 0) {
          const nk = `${nNorm + 1},${nOth},${nTgt}`;
          next[nk] = (next[nk] || 0) + prob * (remNorm / remW);
        }
        if (remOth > 0) {
          const nk = `${nNorm},${nOth + 1},${nTgt}`;
          next[nk] = (next[nk] || 0) + prob * ((remOth * 0.1) / remW);
        }
        if (remTgt > 0) {
          const pHit = (remTgt * 0.1) / remW;
          win += prob * pHit * pGrade;
          if (pGrade < 1.0) {
            const nk = `${nNorm},${nOth},${nTgt + 1}`;
            next[nk] = (next[nk] || 0) + prob * pHit * (1 - pGrade);
          }
        }
      }
      dp = next;
    }
    return win;
  };

  function fmtPct(p) {
    if (p <= 0) return '—';
    if (p >= 0.01) return (p * 100).toFixed(2) + '%';
    if (p >= 0.001) return (p * 100).toFixed(3) + '%';
    return (p * 100).toFixed(4) + '%';
  }

  function fmtOrbs(n) {
    if (!isFinite(n) || n <= 0) return '—';
    const unit = window.t('t4.orbUnit');
    const sep = window.getLang() === 'en' ? ' ' : ' ';
    if (n >= 1000) return Math.round(n).toLocaleString() + sep + unit;
    if (n >= 100) return n.toFixed(1) + sep + unit;
    return n.toFixed(2) + sep + unit;
  }

  let oddsSelectedSpecials = null;
  function renderOddsSpecialCheckboxes() {
    const wrap = document.getElementById('oddsSpecialChecks');
    if (!wrap) return;
    if (!oddsSelectedSpecials) oddsSelectedSpecials = new Set(CFG.defaultOddsSpecials);
    const specials = AFFIXES.filter(a => a.special);
    wrap.innerHTML = specials.map(a => `
      <label title="${window.tAffixDesc(a.id)}">
        <input type="checkbox" class="odds-sp-cb" value="${a.id}" ${oddsSelectedSpecials.has(a.id) ? 'checked' : ''} />
        ${window.tAffix(a.id)}
      </label>`).join('');
    wrap.querySelectorAll('.odds-sp-cb').forEach(cb => {
      cb.addEventListener('change', () => {
        oddsSelectedSpecials = new Set(Array.from(wrap.querySelectorAll('.odds-sp-cb:checked')).map(x => x.value));
        renderOddsTab(window.computeCosts());
      });
    });

    const descWrap = document.getElementById('specialDescCards');
    if (descWrap) {
      descWrap.innerHTML = specials.map(a => `
        <div class="sp-info-card">
          <div style="font-weight:700;color:#e9d5ff;margin-bottom:2px;">${window.tAffix(a.id)} <span class="small-note">(G1 ${a.sign}${a.g1}${a.unit} → G6 ${a.sign}${a.g1*4}${a.unit})</span></div>
          <div class="small-note" style="color:#dbeafe;">${window.tAffixDesc(a.id)}</div>
        </div>`).join('');
    }
  }

  function renderOddsTab(costs) {
    if (!oddsSelectedSpecials) oddsSelectedSpecials = new Set(CFG.defaultOddsSpecials);
    const checked = Array.from(oddsSelectedSpecials);
    const m = checked.length;
    const names = checked.map(id => window.tAffix(id)).join(' / ');
    document.getElementById('oddsAnyTitle').textContent = m > 0
      ? window.t('t4.anyTitle', { m, names })
      : window.t('t4.anyNone');

    const cResh = costs.reshaping_orb.eff;
    const cRef  = costs.reforging_orb.eff;
    const cFoc  = costs.focus_orb.eff;

    const tiers = [
      { key: 't4.g1plus', pReshG: 1.0,  pRefG: 1.0,   best: true },
      { key: 't4.g2plus', pReshG: 7/15, pRefG: 31/63 },
      { key: 't4.g3plus', pReshG: 3/15, pRefG: 15/63 },
      { key: 't4.g4plus', pReshG: 1/15, pRefG: 7/63 },
      { key: 't4.g5plus', pReshG: 0,    pRefG: 3/63 },
      { key: 't4.g6only', pReshG: 0,    pRefG: 1/63 },
    ];

    function buildSpecialTable(targetCount) {
      return tiers.map(t => {
        const pR = t.pReshG > 0 ? window.exactSpecialHitProb(targetCount, t.pReshG, 4) : 0;
        const pF = window.exactSpecialHitProb(targetCount, t.pRefG, 4);
        const nR = pR > 0 ? 1 / pR : Infinity;
        const nF = pF > 0 ? 1 / pF : Infinity;
        const costR = pR > 0 ? nR * cResh : Infinity;
        const costF = pF > 0 ? nF * cRef : Infinity;
        const reshCheaper = costR < costF;
        return `
          <tr ${t.best ? 'style="background:rgba(52,211,153,0.08);"' : ''}>
            <td><strong>${window.t(t.key)}</strong>${t.best ? ` <span class="tag buy">${window.t('t4.bestFish')}</span>` : ''}</td>
            <td class="num">${fmtPct(pR)}</td>
            <td class="num" style="${reshCheaper && isFinite(costR) ? 'color:var(--green);font-weight:700;' : ''}">
              ${isFinite(nR) ? `${fmtOrbs(nR)} <span style="color:var(--gold);">(${window.fmtGold(costR)})</span>` : window.t('t4.impossible')}
            </td>
            <td class="num">${fmtPct(pF)}</td>
            <td class="num" style="${!reshCheaper && isFinite(costF) ? 'color:var(--green);font-weight:700;' : ''}">
              ${isFinite(nF) ? `${fmtOrbs(nF)} <span style="color:var(--gold);">(${window.fmtGold(costF)})</span>` : '—'}
            </td>
          </tr>`;
      }).join('');
    }

    document.getElementById('oddsAnyBody').innerHTML = m > 0
      ? buildSpecialTable(m)
      : `<tr><td colspan="5" style="text-align:center;color:var(--muted);">${window.t('t4.anyNone')}</td></tr>`;
    document.getElementById('oddsSingleBody').innerHTML = buildSpecialTable(1);

    const pAny = m > 0 ? window.exactSpecialHitProb(m, 1.0, 4) : 0;
    const pOne = window.exactSpecialHitProb(1, 1.0, 4);
    if (m > 0) {
      const medAny = Math.ceil(Math.log(0.5) / Math.log(1 - pAny));
      const p90Any = Math.ceil(Math.log(0.1) / Math.log(1 - pAny));
      const medOne = Math.ceil(Math.log(0.5) / Math.log(1 - pOne));
      const p90One = Math.ceil(Math.log(0.1) / Math.log(1 - pOne));
      document.getElementById('oddsLuckNote').innerHTML = window.t('t4.luckNote', {
        unit: window.fmtGold(cResh), m,
        evAny: (1/pAny).toFixed(1), costAny: window.fmtGold(cResh/pAny),
        medAny, medAnyC: window.fmtGold(medAny*cResh), p90Any, p90AnyC: window.fmtGold(p90Any*cResh),
        evOne: (1/pOne).toFixed(1), costOne: window.fmtGold(cResh/pOne),
        medOne, medOneC: window.fmtGold(medOne*cResh), p90One, p90OneC: window.fmtGold(p90One*cResh)
      });
    } else {
      document.getElementById('oddsLuckNote').innerHTML = '';
    }

    const pG4_resh = 1 - Math.pow(14/15, 4);
    const pG4G3_resh = 1 - Math.pow(14/15, 4) - 4 * (1/15) * Math.pow(12/15, 3);
    const pG5_ref = 1 - Math.pow(60/63, 4);
    const pG6_ref = 1 - Math.pow(62/63, 4);
    const pTwoG5_ref = 1 - Math.pow(60/63, 4) - 4 * (3/63) * Math.pow(60/63, 3);
    const pG6G4_ref = 1 - Math.pow(62/63, 4) - 4 * (1/63) * Math.pow(56/63, 3);

    const focK = CFG.oddsFocusK || 8;
    const foc4 = window.calcFocusProbs(4, focK, 0, 0, CFG.plannerT0Count || 4);
    const foc3 = window.calcFocusProbs(3, focK, 0, 1, CFG.plannerT0Count || 4);

    const commonRows = [
      { name: window.t('t4.c1'), orb: window.tItem('reshaping_orb'), unit: cResh, p: pG4_resh },
      { name: window.t('t4.c2'), orb: window.tItem('reshaping_orb'), unit: cResh, p: pG4G3_resh },
      { name: window.t('t4.c3'), orb: window.tItem('reforging_orb'), unit: cRef, p: pG5_ref },
      { name: window.t('t4.c4'), orb: window.tItem('reforging_orb'), unit: cRef, p: pG6_ref },
      { name: window.t('t4.c5'), orb: window.tItem('reforging_orb'), unit: cRef, p: pG6G4_ref },
      { name: window.t('t4.c6'), orb: window.tItem('reforging_orb'), unit: cRef, p: pTwoG5_ref },
      { name: window.t('t4.c7', { k: focK }), orb: window.tItem('focus_orb'), unit: cFoc, p: foc4.pAtLeast3 },
      { name: window.t('t4.c8', { k: focK }), orb: window.tItem('focus_orb'), unit: cFoc, p: foc4.pAll },
      { name: window.t('t4.c9', { k: focK }), orb: window.tItem('focus_orb'), unit: cFoc, p: foc3.pAll },
    ];

    document.getElementById('oddsCommonBody').innerHTML = commonRows.map(r => {
      const expN = 1 / r.p;
      const p90N = Math.ceil(Math.log(0.1) / Math.log(1 - r.p));
      return `
        <tr>
          <td><strong>${r.name}</strong></td>
          <td>${r.orb} <span class="small-note">(${window.fmtGold(r.unit)})</span></td>
          <td class="num">${fmtPct(r.p)}</td>
          <td class="num">${fmtOrbs(expN)}</td>
          <td class="num" style="color:var(--gold);font-weight:700;">${window.fmtGold(expN * r.unit)}</td>
          <td class="num small-note">${p90N} ${window.t('t4.orbUnit')} (${window.fmtGold(p90N * r.unit)})</td>
        </tr>`;
    }).join('');
  }

  // ===================== TAB 5: CRAFT OF EXILE SIMULATOR =====================
  function rollGrade(source) {
    const r = Math.random();
    if (source === 'craft') {
      if (r < 4/7) return 1;
      if (r < 6/7) return 2;
      return 3;
    }
    if (source === 'reshape') {
      if (r < 8/15) return 1;
      if (r < 12/15) return 2;
      if (r < 14/15) return 3;
      return 4;
    }
    if (r < 32/63) return 1;
    if (r < 48/63) return 2;
    if (r < 56/63) return 3;
    if (r < 60/63) return 4;
    if (r < 62/63) return 5;
    return 6;
  }

  function drawAffixId(excludeSet, focusSet = null) {
    let totalW = 0;
    const pool = [];
    for (const a of AFFIXES) {
      if (excludeSet.has(a.id)) continue;
      const w = (focusSet && !a.special && focusSet.has(a.id)) ? 5.0 : a.w;
      totalW += w;
      pool.push({ id: a.id, w });
    }
    let r = Math.random() * totalW;
    for (const p of pool) {
      r -= p.w;
      if (r <= 0) return p.id;
    }
    return pool[pool.length - 1].id;
  }

  function addLedger(itemId, qty = 1) {
    window.sim.ledger[itemId] = (window.sim.ledger[itemId] || 0) + qty;
  }

  function addSimLog(msg) {
    window.sim.rollSeq++;
    window.sim.log.unshift(`#${window.sim.rollSeq} ${msg}`);
    if (window.sim.log.length > 40) window.sim.log.pop();
  }

  function summarizeLines(lines) {
    return lines.map(l => `${l.locked ? '🔒' : ''}${window.tAffix(l.id)} G${l.grade}`).join(' / ');
  }

  function simGenerateOrbResult(orbId, curLines) {
    const next = curLines.map(l => ({ ...l }));
    const lockedIdx = next.findIndex(l => l.locked);
    const unlockedIdxs = next.map((l, i) => i).filter(i => i !== lockedIdx);

    if (orbId === 'reshaping_orb' || orbId === 'reforging_orb') {
      const exclude = new Set(lockedIdx >= 0 ? [next[lockedIdx].id] : []);
      const gSrc = orbId === 'reshaping_orb' ? 'reshape' : 'reforge';
      for (const i of unlockedIdxs) {
        const id = drawAffixId(exclude);
        exclude.add(id);
        next[i] = { id, grade: rollGrade(gSrc), locked: false };
      }
      return next;
    }
    if (orbId === 'focus_orb') {
      const exclude = new Set(lockedIdx >= 0 ? [next[lockedIdx].id] : []);
      const focusSet = new Set(window.sim.focusIds);
      for (const i of unlockedIdxs) {
        const id = drawAffixId(exclude, focusSet);
        exclude.add(id);
        next[i] = { id, grade: next[i].grade, locked: false };
      }
      return next;
    }
    if (orbId === 'mutation_orb') {
      if (unlockedIdxs.length < 2) return null;
      const shuffled = [...unlockedIdxs].sort(() => Math.random() - 0.5);
      const chosen = new Set(shuffled.slice(0, 2));
      const exclude = new Set(next.filter((l, i) => !chosen.has(i)).map(l => l.id));
      for (const i of chosen) {
        const id = drawAffixId(exclude);
        exclude.add(id);
        next[i] = { id, grade: rollGrade('reforge'), locked: false };
      }
      return next;
    }
    if (orbId === 'exchange_orb') {
      if (unlockedIdxs.length < 2) return null;
      const grades = unlockedIdxs.map(i => next[i].grade);
      for (let i = grades.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [grades[i], grades[j]] = [grades[j], grades[i]];
      }
      unlockedIdxs.forEach((idx, k) => { next[idx].grade = grades[k]; });
      return next;
    }
    if (orbId === 'attunement_orb') {
      for (const i of unlockedIdxs) {
        const r = Math.random();
        let g = next[i].grade;
        if (r < 0.65) g = Math.max(1, g - 1);
        else if (r >= 0.85) g = Math.min(6, g + 1);
        next[i].grade = g;
      }
      return next;
    }
    return null;
  }

  window.simCraftNew = function(targetStars = 4, chargeCores = true) {
    window.sim.pending = null;
    window.sim.pickingLock = false;
    window.sim.stars = targetStars;
    window.sim.lines = [];
    const ex = new Set();
    for (let i = 0; i < targetStars; i++) {
      const id = drawAffixId(ex);
      ex.add(id);
      window.sim.lines.push({ id, grade: rollGrade('craft'), locked: false });
    }
    if (chargeCores) {
      addLedger('basic_talisman_core', targetStars >= 2 ? 6 : 1);
      if (targetStars >= 3) addLedger('advanced_talisman_core', 1);
      if (targetStars >= 4) addLedger('expert_talisman_core', 1);
      addSimLog(`✨ ${targetStars}★: ${summarizeLines(window.sim.lines)}`);
    } else {
      addSimLog(`🆓 ${targetStars}★: ${summarizeLines(window.sim.lines)}`);
    }
    renderSimTab(window.computeCosts());
  };

  window.simUpgradeStar = function() {
    if (window.sim.pending || window.sim.stars >= 4) return;
    const nextStar = window.sim.stars + 1;
    if (nextStar === 2) addLedger('basic_talisman_core', 5);
    else if (nextStar === 3) addLedger('advanced_talisman_core', 1);
    else if (nextStar === 4) addLedger('expert_talisman_core', 1);
    const ex = new Set(window.sim.lines.map(l => l.id));
    const id = drawAffixId(ex);
    const g = rollGrade('craft');
    window.sim.lines.push({ id, grade: g, locked: false });
    window.sim.stars = nextStar;
    addSimLog(`⬆️ ${nextStar}★ + ${window.tAffix(id)} G${g}`);
    renderSimTab(window.computeCosts());
  };

  window.simUseOrb = function(orbId) {
    if (window.sim.pending) return;
    if (orbId === 'binding_orb') {
      if (window.sim.lines.some(l => l.locked)) {
        alert(window.t('t5.alertMaxLock'));
        return;
      }
      window.sim.pickingLock = !window.sim.pickingLock;
      renderSimTab(window.computeCosts());
      return;
    }
    window.sim.pickingLock = false;
    const newLines = simGenerateOrbResult(orbId, window.sim.lines);
    if (!newLines) {
      alert(window.t('t5.alertNeed2'));
      return;
    }
    addLedger(orbId, 1);

    const fastMode = document.getElementById('simFastMode')?.checked;
    const hitNotable = newLines.some(l => (AFFIX_MAP[l.id]?.special && !l.locked) || (l.grade === 6 && !l.locked));
    if (fastMode && !hitNotable) {
      window.sim.lines = newLines;
      addSimLog(`${window.tItem(orbId)} ⚡ → ${summarizeLines(newLines)}`);
    } else {
      window.sim.pending = { orbId, newLines };
    }
    renderSimTab(window.computeCosts());
  };

  window.simPickLockLine = function(idx) {
    if (!window.sim.pickingLock) return;
    window.sim.lines.forEach((l, i) => { l.locked = (i === idx); });
    window.sim.pickingLock = false;
    addLedger('binding_orb', 1);
    addSimLog(`🔒 ${window.tItem('binding_orb')} → ${window.tAffix(window.sim.lines[idx].id)} G${window.sim.lines[idx].grade}`);
    renderSimTab(window.computeCosts());
  };

  window.simUnlockLine = function(idx) {
    if (window.sim.pending) return;
    const l = window.sim.lines[idx];
    if (!l || !l.locked) return;
    l.locked = false;
    addSimLog(`🔓 ${window.tAffix(l.id)} G${l.grade}`);
    renderSimTab(window.computeCosts());
  };

  window.simResolvePending = function(acceptNew) {
    if (!window.sim.pending) return;
    const { orbId, newLines } = window.sim.pending;
    if (acceptNew) {
      window.sim.lines = newLines;
      addSimLog(`${window.tItem(orbId)} → ✅ ${summarizeLines(newLines)}`);
    } else {
      addSimLog(`${window.tItem(orbId)} → 🛡️ (${summarizeLines(newLines)})`);
    }
    window.sim.pending = null;
    renderSimTab(window.computeCosts());
  };

  window.simToggleFocusId = function(id) {
    const idx = window.sim.focusIds.indexOf(id);
    if (idx >= 0) window.sim.focusIds.splice(idx, 1);
    else {
      if (window.sim.focusIds.length >= 10) return;
      window.sim.focusIds.push(id);
    }
    renderSimTab(window.computeCosts());
  };

  window.simPresetFocus = function(count) {
    if (count === 0) window.sim.focusIds = [];
    else {
      window.sim.focusIds = AFFIXES
        .filter(a => !a.special)
        .sort((a, b) => window.getEffWeight(b.id) - window.getEffWeight(a.id))
        .slice(0, count)
        .map(a => a.id);
    }
    renderSimTab(window.computeCosts());
  };

  window.simResetLedger = function() {
    window.sim.ledger = {};
    window.sim.log = [];
    window.sim.rollSeq = 0;
    document.getElementById('simAutoResult').innerHTML = '';
    renderSimTab(window.computeCosts());
  };

  window.simSendToAdvisor = function() {
    if (window.sim.pending) { alert(window.t('t5.alertPending')); return; }
    window.state.stars = window.sim.stars;
    const fallbackId = AFFIXES[0].id;
    for (let i = 0; i < 4; i++) {
      window.state.current[i] = window.sim.lines[i] ? { ...window.sim.lines[i] } : { id: fallbackId, grade: 1, locked: false };
    }
    window.copyCurrentToNew();
    window.saveState();
    window.renderAll();
    document.querySelector('.tab-btn[data-tab="advisor"]').click();
  };

  window.simRunAuto = function() {
    if (window.sim.pending) { alert(window.t('t5.alertPending')); return; }
    const orbId = document.getElementById('simAutoOrb').value;
    const cond = document.getElementById('simAutoCond').value;
    const maxTries = Math.max(1, Math.min(5000, Number(document.getElementById('simAutoMax').value) || 300));
    const costs = window.computeCosts();
    const unitCost = costs[orbId].eff;

    const spIdx = window.sim.lines.findIndex(l => AFFIX_MAP[l.id]?.special && !l.locked);
    if ((cond === 'attune_sp_up1' || cond === 'attune_sp_g6') && (orbId !== 'attunement_orb' || spIdx < 0)) {
      document.getElementById('simAutoResult').innerHTML = `<div class="banner warn">${window.t('t5.autoNeedAtt')}</div>`;
      return;
    }
    if ((cond === 'attune_sp_up1' || cond === 'attune_sp_g6') && window.sim.lines[spIdx].grade >= 6) {
      document.getElementById('simAutoResult').innerHTML = `<div class="banner good">${window.t('t5.autoAlreadyG6')}</div>`;
      return;
    }
    if (cond === 'exch_g6_to_sp' && (orbId !== 'exchange_orb' || spIdx < 0 || !window.sim.lines.some(l => !l.locked && l.grade === 6))) {
      document.getElementById('simAutoResult').innerHTML = `<div class="banner warn">${window.t('t5.autoNeedExch')}</div>`;
      return;
    }
    if (cond === 'exch_g6_to_sp' && window.sim.lines[spIdx].grade === 6) {
      document.getElementById('simAutoResult').innerHTML = `<div class="banner good">${window.t('t5.autoAlreadyG6')}</div>`;
      return;
    }

    const startSpGrade = spIdx >= 0 ? window.sim.lines[spIdx].grade : 0;
    const condDef = CFG.autoConds.find(c => c.id === cond);

    function checkHit(lines) {
      if (cond === 'any_g6') return lines.some(l => !l.locked && l.grade === 6);
      if (cond === 'g4_g3') {
        const gs = lines.map(l => l.grade).sort((a, b) => b - a);
        return gs.length >= 2 && gs[0] >= 4 && gs[1] >= 3;
      }
      if (cond === 'build_3') return lines.filter(l => window.getEffWeight(l.id) >= 60).length >= 3;
      if (cond === 'build_4') return lines.filter(l => window.getEffWeight(l.id) >= 60).length >= Math.min(4, lines.length);
      if (cond === 'attune_sp_up1') return lines[spIdx].grade > startSpGrade;
      if (cond === 'attune_sp_g6') return lines[spIdx].grade === 6;
      if (cond === 'exch_g6_to_sp') return lines[spIdx].grade === 6;
      if (condDef && condDef.check) return condDef.check(lines, { spIdx, startSpGrade });
      return false;
    }

    let tries = 0, success = false;
    for (let t = 1; t <= maxTries; t++) {
      const rolled = simGenerateOrbResult(orbId, window.sim.lines);
      if (!rolled) break;
      tries++;
      addLedger(orbId, 1);

      if (cond === 'attune_sp_g6') {
        if (rolled[spIdx].grade > window.sim.lines[spIdx].grade) window.sim.lines = rolled;
        if (window.sim.lines[spIdx].grade === 6) { success = true; break; }
        continue;
      }
      if (checkHit(rolled)) {
        window.sim.lines = rolled;
        success = true;
        break;
      }
    }

    const spent = tries * unitCost;
    const orbName = window.tItem(orbId);
    if (success) {
      addSimLog(`🤖 ✅ ${tries}× ${orbName} (${window.fmtGold(spent)}) → ${summarizeLines(window.sim.lines)}`);
      document.getElementById('simAutoResult').innerHTML = `<div class="banner good">${window.t('t5.autoHit', { n: tries, orb: orbName, cost: window.fmtGold(spent) })}</div>`;
    } else {
      addSimLog(`🤖 💀 ${tries}× ${orbName} (${window.fmtGold(spent)})`);
      document.getElementById('simAutoResult').innerHTML = `<div class="banner danger">${window.t('t5.autoMiss', { n: tries, orb: orbName, cost: window.fmtGold(spent) })}</div>`;
    }
    renderSimTab(costs);
  };

  function renderAutoDropdowns() {
    const orbSel = document.getElementById('simAutoOrb');
    if (orbSel) {
      const prev = orbSel.value || 'reshaping_orb';
      const opts = [
        ['reshaping_orb', '🔄', window.t('t5.orbDescResh')],
        ['reforging_orb', '🔥', window.t('t5.orbDescRef')],
        ['focus_orb', '🎯', window.t('t5.orbDescFoc', { n: window.sim.focusIds.length })],
        ['attunement_orb', '📈', window.t('t5.orbDescAtt')],
        ['exchange_orb', '🔀', window.t('t5.orbDescExch')],
      ];
      orbSel.innerHTML = opts.map(([id, ic, desc]) =>
        `<option value="${id}"${prev===id?' selected':''}>${ic} ${window.tItem(id)} — ${desc}</option>`).join('');
    }
    const condSel = document.getElementById('simAutoCond');
    if (condSel) {
      const prev = condSel.value || CFG.autoConds[0].id;
      condSel.innerHTML = CFG.autoConds.map(c => {
        const lbl = typeof c.label === 'function' ? c.label() : getL(c.label);
        return `<option value="${c.id}"${prev===c.id?' selected':''}>${lbl}</option>`;
      }).join('');
    }
  }

  function renderSimTab(costs) {
    if (window.sim.lines.length === 0) {
      window.simCraftNew(4, false);
      return;
    }
    renderAutoDropdowns();
    const starLabel = window.t('star.' + window.sim.stars);
    const info = window.scoreLines(window.sim.lines, window.sim.stars);

    const linesHtml = window.sim.lines.map((l, idx) => {
      const a = AFFIX_MAP[l.id];
      const w = window.getEffWeight(l.id);
      const cls = ['sim-line', a.special ? 'special' : '', l.locked ? 'locked' : '', window.sim.pickingLock ? 'lock-pickable' : ''].join(' ');
      const clickAttr = window.sim.pickingLock ? `onclick="simPickLockLine(${idx})"` : '';
      return `
        <div class="${cls}" ${clickAttr}>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="grade-badge g${l.grade}">G${l.grade}</span>
            <strong style="color:${a.special ? '#e9d5ff' : (w >= 90 ? '#fed7aa' : (w >= 60 ? '#bfdbfe' : '#cbd5e1'))};">${window.tAffix(l.id)}</strong>
            <span style="color:var(--cyan);font-weight:600;font-size:0.86rem;">${window.formatAffixVal(l.id, l.grade)}</span>
            ${w >= 90 ? `<span class="tag hot">${window.t('t5.tagT0')}</span>` : (w >= 60 ? `<span class="tag craft">${window.t('t5.tagCore')}</span>` : '')}
          </div>
          <div>
            ${l.locked
              ? `<button class="sm" style="border-color:var(--gold);color:var(--gold);" onclick="simUnlockLine(${idx})">${window.t('t5.lockedUnlock')}</button>`
              : (window.sim.pickingLock ? `<span class="tag best">${window.t('t5.clickToLock')}</span>` : '')}
          </div>
        </div>`;
    }).join('');

    const stoneTypeLbl = CFG.mode === 'skilling' ? window.t('t5.stoneSkilling') : window.t('t5.stoneCombat');
    document.getElementById('simStoneView').innerHTML = `
      <div class="sim-stone s${window.sim.stars}">
        <div class="sim-stone-head">
          <div>
            <strong style="font-size:1.02rem;">${stoneTypeLbl} · ${starLabel}</strong>
            ${window.sim.pickingLock ? `<span class="tag best" style="margin-left:8px;">${window.t('t5.pickLockHint')}</span>` : ''}
          </div>
          <div class="small-note">${window.t('t1.kpiGradeSum')} <strong style="color:#fff;">${info.multSum.toFixed(1)}x</strong> ｜ ${window.t('t1.kpiScore')} <strong style="color:var(--cyan);">${Math.round(info.totalScore)}</strong></div>
        </div>
        ${linesHtml}
      </div>`;

    const pendEl = document.getElementById('simPendingView');
    if (window.sim.pending) {
      const oldS = window.scoreLines(window.sim.lines, window.sim.stars).totalScore;
      const newS = window.scoreLines(window.sim.pending.newLines, window.sim.stars).totalScore;
      const diff = Math.round(newS - oldS);
      const renderMini = arr => arr.map(l => {
        const a = AFFIX_MAP[l.id];
        return `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:0.85rem;">
          <span><span class="grade-badge g${l.grade}">G${l.grade}</span> ${l.locked ? '🔒 ' : ''}<strong style="color:${a.special?'#e9d5ff':'#fff'};">${window.tAffix(l.id)}</strong></span>
          <span style="color:var(--cyan);">${window.formatAffixVal(l.id, l.grade)}</span>
        </div>`;
      }).join('');
      pendEl.innerHTML = `
        <div class="pending-wrap">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
            <strong>${window.t('t5.pendingTitle', { orb: window.tItem(window.sim.pending.orbId) })}</strong>
            <span class="tag ${diff >= 0 ? 'buy' : 'hot'}">${diff >= 0 ? '+' + diff : diff} ${window.t('t1.pts')}</span>
          </div>
          <div class="pending-grid">
            <div class="pending-col">
              <div class="small-note" style="margin-bottom:6px;">${window.t('t5.pendingOld', { score: Math.round(oldS) })}</div>
              ${renderMini(window.sim.lines)}
            </div>
            <div class="pending-col" style="border-color:var(--green);">
              <div class="small-note" style="margin-bottom:6px;color:var(--green);">${window.t('t5.pendingNew', { score: Math.round(newS) })}</div>
              ${renderMini(window.sim.pending.newLines)}
            </div>
          </div>
          <div style="display:flex;gap:10px;">
            <button style="flex:1;" onclick="simResolvePending(false)">${window.t('t5.btnKeepOld')}</button>
            <button class="green" style="flex:1;" onclick="simResolvePending(true)">${window.t('t5.btnTakeNew')}</button>
          </div>
        </div>`;
    } else {
      pendEl.innerHTML = '';
    }

    const upBtn = document.getElementById('simUpgradeBtn');
    if (window.sim.stars >= 4) {
      upBtn.disabled = true;
      upBtn.textContent = window.t('t5.upMax');
    } else {
      const nextS = window.sim.stars + 1;
      const upCost = nextS === 2 ? 5 * costs.basic_talisman_core.eff : (nextS === 3 ? costs.advanced_talisman_core.eff : costs.expert_talisman_core.eff);
      upBtn.disabled = !!window.sim.pending;
      upBtn.textContent = window.t('t5.upTo', { s: nextS, cost: window.fmtGold(upCost) });
    }

    const orbMeta = [
      { id: 'reshaping_orb',  icon: '🔄', desc: window.t('t5.orbDescResh') },
      { id: 'reforging_orb',  icon: '🔥', desc: window.t('t5.orbDescRef') },
      { id: 'focus_orb',      icon: '🎯', desc: window.t('t5.orbDescFoc', { n: window.sim.focusIds.length }) },
      { id: 'mutation_orb',   icon: '🧬', desc: window.t('t5.orbDescMut') },
      { id: 'exchange_orb',   icon: '🔀', desc: window.t('t5.orbDescExch') },
      { id: 'attunement_orb', icon: '📈', desc: window.t('t5.orbDescAtt') },
      { id: 'binding_orb',    icon: '🔒', desc: window.sim.pickingLock ? window.t('t5.orbDescBindC') : window.t('t5.orbDescBind') },
    ];
    document.getElementById('simOrbGrid').innerHTML = orbMeta.map(o => `
      <button class="orb-btn" ${window.sim.pending ? 'disabled' : ''} onclick="simUseOrb('${o.id}')">
        <span class="o-name">${o.icon} ${window.tItem(o.id)}</span>
        <span class="o-price">${window.fmtGold(costs[o.id].eff)}</span>
        <span class="o-desc">${o.desc}</span>
      </button>`).join('');

    const fcEl = document.getElementById('simFocusCount');
    if (fcEl) fcEl.textContent = window.sim.focusIds.length;
    const focusSet = new Set(window.sim.focusIds);
    const normalSorted = AFFIXES.filter(a => !a.special).sort((a, b) => window.getEffWeight(b.id) - window.getEffWeight(a.id));
    document.getElementById('simFocusPicker').innerHTML = normalSorted.map(a => `
      <span class="fp-pill ${focusSet.has(a.id) ? 'sel' : ''}" onclick="simToggleFocusId('${a.id}')">${window.tAffix(a.id)}</span>`).join('');

    let totalGold = 0, totalOrbs = 0;
    const pills = [];
    const orbIds = new Set(['reshaping_orb','reforging_orb','focus_orb','mutation_orb','exchange_orb','attunement_orb','binding_orb']);
    for (const [id, qty] of Object.entries(window.sim.ledger)) {
      if (qty <= 0) continue;
      const sub = qty * (costs[id]?.eff || 0);
      totalGold += sub;
      if (orbIds.has(id)) totalOrbs += qty;
      pills.push(`<span class="ledger-pill"><strong>${window.tItem(id)}</strong> ×${qty} <span style="color:var(--gold);">(${window.fmtGold(sub)})</span></span>`);
    }
    document.getElementById('simTotalGold').textContent = totalGold > 0 ? window.fmtGold(totalGold) : '0';
    document.getElementById('simTotalOrbs').textContent = `${totalOrbs} ${window.t('t4.orbUnit')}`;
    document.getElementById('simCurScore').textContent = Math.round(info.totalScore);
    document.getElementById('simLedgerPills').innerHTML = pills.length ? pills.join('') : `<span class="small-note">${window.t('t5.ledgerEmpty')}</span>`;

    document.getElementById('simLogBox').innerHTML = window.sim.log.length
      ? window.sim.log.map(line => `<div class="sim-log-item">${line}</div>`).join('')
      : `<div class="small-note">${window.t('t5.logEmpty')}</div>`;
  }

  // ===================== CONTROLS & INITIALIZATION =====================
  window.renderWeightEditor = function() {
    const sumEl = document.getElementById('weightSummaryTitle');
    if (sumEl) sumEl.textContent = window.t('t1.weightSummary', { n: AFFIXES.length });
    const el = document.getElementById('weightEditor');
    if (!el) return;
    el.innerHTML = AFFIXES.map(a => `
      <div class="weight-item" title="${a.special ? window.tAffixDesc(a.id) : ''}">
        <span style="color:${a.special?'var(--purple)':'var(--text)'};">${window.tAffix(a.id)}</span>
        <input type="number" min="0" max="200" step="5" data-w-id="${a.id}" value="${window.state.weights[a.id] || 0}" />
      </div>`).join('');
    el.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('change', e => {
        window.state.weights[e.target.dataset.wId] = Math.max(0, Math.min(200, Number(e.target.value) || 0));
        window.saveState();
        window.renderAll();
      });
    });
  };

  function populateDynamicDropdowns() {
    // Guzzling pouch levels
    const sel = document.getElementById('guzzlingLevel');
    if (sel) {
      let html = `<option value="-1">${window.t('ctrl.unequipped')}</option>`;
      for (let lv = 0; lv <= 20; lv++) {
        const dc = (0.10 * (1 + window.ENH_BONUS[lv]) * 100).toFixed(2).replace(/\.00$/, '');
        html += `<option value="${lv}">+${lv} (+${dc}% ${window.t('ctrl.concUnit')})</option>`;
      }
      sel.innerHTML = html;
      sel.value = String(window.state.guzzlingLevel);
    }

    // Belt types
    const btSel = document.getElementById('beltType');
    if (btSel) {
      btSel.innerHTML = window.BELT_OPTIONS.map(o => {
        const lbl = o.base === 0
          ? window.t('ctrl.beltNone')
          : window.t('ctrl.beltSlotPow', { name: window.tItem(o.id), slots: o.slots, pct: o.base });
        return `<option value="${o.base}">${lbl}</option>`;
      }).join('');
      btSel.value = String(window.state.beltBase);
    }

    // Belt enh levels
    const bSel = document.getElementById('beltEnh');
    if (bSel) {
      let bHtml = '';
      for (let lv = 0; lv <= 20; lv++) {
        const mult = (window.ENH_BONUS[lv] * 100).toFixed(1).replace(/\.0$/, '');
        bHtml += `<option value="${lv}">+${lv}${lv > 0 ? ` (+${mult}%)` : ''}</option>`;
      }
      bSel.innerHTML = bHtml;
      bSel.value = String(window.state.beltEnh);
    }

    // Build / Skill Preset dropdown
    const bpSel = document.getElementById('buildPreset');
    if (bpSel && CFG.renderPresetOptions) {
      bpSel.innerHTML = CFG.renderPresetOptions();
      bpSel.value = window.state.buildPreset;
    }

    // Goal dropdown
    const gSel = document.getElementById('goalSelect');
    if (gSel) {
      gSel.innerHTML = [
        ['budget', window.t('t1.goalBudget')],
        ['g6normal', window.t('t1.goalG6Normal')],
        ['g6special', window.t('t1.goalG6Special')]
      ].map(([v, lbl]) => `<option value="${v}">${lbl}</option>`).join('');
      gSel.value = window.state.goal;
    }
  }

  window.loadExample = function(key) {
    const ex = CFG.examples[key];
    if (!ex) return;
    window.state.stars = ex.stars || 4;
    if (ex.goal) window.state.goal = ex.goal;
    window.state.current = ex.lines.map(l => ({ ...l }));
    window.copyCurrentToNew();
    window.saveState();
    window.renderAll();
  };

  window.copyCurrentToNew = function() {
    window.state.newRoll = window.state.current.map(l => ({ ...l }));
    window.saveState();
    window.renderAll();
  };

  window.applyNewRoll = function() {
    window.state.current = window.state.newRoll.map((l, idx) => ({ ...l, locked: window.state.current[idx].locked }));
    window.saveState();
    window.renderAll();
  };

  window.renderAll = function() {
    const costs = window.computeCosts();
    document.querySelectorAll('.star-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.stars) === window.state.stars));
    const pm = document.getElementById('priceMode'); if (pm) pm.value = window.state.priceMode;
    const sm = document.getElementById('sourceMode'); if (sm) sm.value = window.state.sourceMode;
    const at = document.getElementById('useArtisanTea'); if (at) at.checked = !!window.state.useArtisanTea;
    const gl = document.getElementById('guzzlingLevel'); if (gl) gl.value = String(window.state.guzzlingLevel);

    const artRed = window.getArtisanReduction();
    const badge = document.getElementById('artisanEffBadge');
    if (badge) {
      badge.textContent = window.t('ctrl.artRed', { pct: window.state.useArtisanTea ? (artRed * 100).toFixed(2) : '0' });
      badge.className = window.state.useArtisanTea ? 'tag buy' : 'tag hot';
    }

    const bt = document.getElementById('beltType'); if (bt) bt.value = String(window.state.beltBase);
    const be = document.getElementById('beltEnh');
    if (be) {
      be.value = String(window.state.beltEnh);
      be.disabled = Number(window.state.beltBase) <= 0;
    }
    const bp = window.getBeltPowerPct();
    const bpb = document.getElementById('beltPowerBadge');
    if (bpb) bpb.textContent = window.t('ctrl.beltPower', { pct: bp.toFixed(2).replace(/\.?0+$/, '') });

    const bps = document.getElementById('buildPreset'); if (bps) bps.value = window.state.buildPreset;
    const hb = document.getElementById('headerClassBadge');
    if (hb && CFG.getHeaderBadge) hb.textContent = CFG.getHeaderBadge(window.state);
    const gs = document.getElementById('goalSelect'); if (gs) gs.value = window.state.goal;

    if (CFG.onSyncExtraControls) CFG.onSyncExtraControls(window.state);

    renderOwnedSpecialCheckboxes();
    renderLinesEditor('currentLines', window.state.current, false);
    renderLinesEditor('newLines', window.state.newRoll, true);
    renderAdvisor(costs);
    renderMarketTab(costs);
    renderPlannerTab(costs);
    renderOddsSpecialCheckboxes();
    renderOddsTab(costs);
    renderSimTab(costs);
    if (CFG.onRenderTab6) CFG.onRenderTab6(costs);
  };

  window.onLangChanged = function() {
    populateDynamicDropdowns();
    window.renderWeightEditor();
    window.updateMarketStatusPill();
    window.renderAll();
  };

  window.initTalismanApp = function(modeConfig) {
    CFG = modeConfig;
    AFFIXES = CFG.affixes;
    AFFIX_MAP = Object.fromEntries(AFFIXES.map(a => [a.id, a]));
    window.AFFIXES = AFFIXES;
    window.AFFIX_MAP = AFFIX_MAP;
    TOTAL_BASE_WEIGHT = AFFIXES.reduce((s, a) => s + a.w, 0);
    NUM_NORMAL = AFFIXES.filter(a => !a.special).length;
    NUM_SPECIAL = AFFIXES.filter(a => a.special).length;
    window.TOTAL_BASE_WEIGHT = TOTAL_BASE_WEIGHT;

    // Seed defaults from modeConfig
    window.state.buildPreset = CFG.defaultPreset;
    window.state.prefMode = CFG.defaultPrefMode || 'balanced';
    window.state.weights = CFG.getPresetWeights(window.state.buildPreset, window.state.prefMode);
    window.state.current = CFG.defaultCurrent.map(l => ({ ...l }));
    window.state.newRoll = CFG.defaultNewRoll.map(l => ({ ...l }));
    window.sim.focusIds = [...CFG.defaultFocusIds];

    window.loadState();
    // Validate loaded preset/weights against current mode
    if (!CFG.isValidPreset(window.state.buildPreset)) {
      window.state.buildPreset = CFG.defaultPreset;
      window.state.weights = CFG.getPresetWeights(window.state.buildPreset, window.state.prefMode);
    }
    if (!window.state.current.every(l => AFFIX_MAP[l.id])) {
      window.state.current = CFG.defaultCurrent.map(l => ({ ...l }));
    }
    if (!window.state.newRoll.every(l => AFFIX_MAP[l.id])) {
      window.state.newRoll = CFG.defaultNewRoll.map(l => ({ ...l }));
    }

    // Bind language buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => window.setLang(btn.dataset.lang));
    });

    // Bind tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
      });
    });

    document.querySelectorAll('.star-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.state.stars = Number(btn.dataset.stars);
        window.saveState();
        window.renderAll();
      });
    });

    document.getElementById('priceMode').addEventListener('change', e => { window.state.priceMode = e.target.value; window.saveState(); window.renderAll(); });
    document.getElementById('sourceMode').addEventListener('change', e => { window.state.sourceMode = e.target.value; window.saveState(); window.renderAll(); });
    document.getElementById('useArtisanTea').addEventListener('change', e => { window.state.useArtisanTea = e.target.checked; window.saveState(); window.renderAll(); });
    document.getElementById('guzzlingLevel').addEventListener('change', e => { window.state.guzzlingLevel = Number(e.target.value); window.saveState(); window.renderAll(); });
    document.getElementById('beltType').addEventListener('change', e => { window.state.beltBase = Number(e.target.value) || 0; window.saveState(); window.renderAll(); });
    document.getElementById('beltEnh').addEventListener('change', e => { window.state.beltEnh = Number(e.target.value) || 0; window.saveState(); window.renderAll(); });
    document.getElementById('goalSelect').addEventListener('change', e => { window.state.goal = e.target.value; window.saveState(); window.renderAll(); });
    document.getElementById('buildPreset').addEventListener('change', e => {
      window.state.buildPreset = e.target.value;
      window.state.weights = CFG.getPresetWeights(window.state.buildPreset, window.state.prefMode);
      window.renderWeightEditor();
      window.saveState();
      window.renderAll();
    });
    document.getElementById('btnRefresh').addEventListener('click', window.fetchLiveMarket);

    if (CFG.bindExtraControls) CFG.bindExtraControls();

    window.applyStaticI18n();
    populateDynamicDropdowns();
    window.renderWeightEditor();
    window.updateMarketStatusPill();
    window.renderAll();
    window.fetchLiveMarket();
  };
})();

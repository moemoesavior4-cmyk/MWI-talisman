// ===================== SKILLING TAB 6: 3-SLOT BELT LOADOUT CALCULATOR (A vs B) =====================
(function() {
  const LOADOUT_KEY = 'mwi_talisman_skilling_loadout_v1';

  function makeEmptySet(beltBase = 20, beltEnh = 5) {
    return {
      beltBase,
      beltEnh,
      talismans: [
        [{ id: '', g: 1 }, { id: '', g: 1 }, { id: '', g: 1 }, { id: '', g: 1 }],
        [{ id: '', g: 1 }, { id: '', g: 1 }, { id: '', g: 1 }, { id: '', g: 1 }],
        [{ id: '', g: 1 }, { id: '', g: 1 }, { id: '', g: 1 }, { id: '', g: 1 }]
      ]
    };
  }

  function makeStarterSetA() {
    const s = makeEmptySet(20, 5);
    s.talismans[0] = [
      { id: 'skilling_speed', g: 4 },
      { id: 'skilling_efficiency', g: 3 },
      { id: 'skilling_rare_find', g: 2 },
      { id: 'sp_epiphany', g: 2 }
    ];
    return s;
  }

  function makeStarterSetB() {
    const s = makeStarterSetA();
    s.talismans[1] = [
      { id: 'milking_speed', g: 4 },
      { id: 'milking_efficiency', g: 3 },
      { id: 'skilling_xp', g: 2 },
      { id: 'sp_abundance', g: 3 }
    ];
    return s;
  }

  const loadout = {
    editSide: 'A',
    focusSkill: 'milking',
    tableView: 'diff', // 'A' | 'B' | 'diff'
    A: makeStarterSetA(),
    B: makeStarterSetB()
  };

  function saveLoadout() {
    try { localStorage.setItem(LOADOUT_KEY, JSON.stringify(loadout)); } catch (e) {}
  }

  function loadLoadout() {
    try {
      const raw = localStorage.getItem(LOADOUT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.A && parsed.B) Object.assign(loadout, parsed);
      }
    } catch (e) {}
  }
  loadLoadout();

  function getBeltSlots(base) {
    const found = window.BELT_OPTIONS.find(b => Number(b.base) === Number(base));
    return found ? found.slots : 0;
  }

  function evaluateSet(setObj) {
    const activeSlots = getBeltSlots(setObj.beltBase);
    const powerPct = window.getBeltPowerPct(setObj.beltBase, setObj.beltEnh);
    const powerMult = 1 + powerPct / 100;

    const totals = {};
    const bestSp = {};       // spId -> { val, grade, slot }
    const duplicateSps = []; // { id, higherG, higherSlot, lowerG, lowerSlot }
    const dupLineSlots = [];

    for (let ti = 0; ti < activeSlots; ti++) {
      const slotLines = setObj.talismans[ti] || [];
      const seenInSlot = new Set();
      let hasDupInSlot = false;

      for (const ln of slotLines) {
        if (!ln || !ln.id) continue;
        const a = window.AFFIX_MAP?.[ln.id];
        if (!a) continue;
        if (seenInSlot.has(ln.id)) {
          hasDupInSlot = true;
          continue;
        }
        seenInSlot.add(ln.id);

        const g = Math.max(1, Math.min(6, Number(ln.g) || 1));
        const val = a.g1 * window.GRADE_MULT[g] * powerMult;

        if (a.special) {
          if (!bestSp[ln.id]) {
            bestSp[ln.id] = { val, grade: g, slot: ti + 1 };
          } else {
            const prev = bestSp[ln.id];
            if (g > prev.grade) {
              duplicateSps.push({ id: ln.id, higherG: g, higherSlot: ti + 1, lowerG: prev.grade, lowerSlot: prev.slot });
              bestSp[ln.id] = { val, grade: g, slot: ti + 1 };
            } else {
              duplicateSps.push({ id: ln.id, higherG: prev.grade, higherSlot: prev.slot, lowerG: g, lowerSlot: ti + 1 });
            }
          }
        } else {
          totals[ln.id] = (totals[ln.id] || 0) + val;
        }
      }
      if (hasDupInSlot) dupLineSlots.push(ti + 1);
    }

    for (const [spId, rec] of Object.entries(bestSp)) {
      totals[spId] = rec.val;
    }

    // Per-skill merged stats
    const perSkill = {};
    for (const sk of window.SKILLING_SKILLS) {
      const speed = (totals.skilling_speed || 0) + (totals[sk.id + '_speed'] || 0);
      const eff   = sk.hasEff ? ((totals.skilling_efficiency || 0) + (totals[sk.id + '_efficiency'] || 0)) : null;
      const xp    = (totals.skilling_xp || 0) + (totals[sk.id + '_xp'] || 0);
      const spFuncVal = totals[sk.sp] || 0;
      const spXpVal   = totals.sp_epiphany || 0;
      perSkill[sk.id] = { speed, eff, xp, spId: sk.sp, spFuncVal, spXpVal };
    }

    return { activeSlots, powerPct, totals, bestSp, duplicateSps, dupLineSlots, perSkill };
  }

  function fmtPctVal(v, signed = false) {
    if (v === null || v === undefined) return '—';
    const abs = Math.abs(v);
    if (abs < 0.005) return signed ? '0%' : '+0%';
    const s = abs.toFixed(2).replace(/\.?0+$/, '');
    if (signed) return (v > 0 ? '+' : '−') + s + '%';
    return '+' + s + '%';
  }

  function diffSpan(delta) {
    if (delta === null || delta === undefined) return '<span class="diff-zero">—</span>';
    if (Math.abs(delta) < 0.005) return '<span class="diff-zero">0%</span>';
    const cls = delta > 0 ? 'diff-pos' : 'diff-neg';
    return `<span class="${cls}">${fmtPctVal(delta, true)}</span>`;
  }

  window.skLoadoutSelectSide = function(side) {
    loadout.editSide = side;
    saveLoadout();
    window.renderSkillingLoadoutTab();
  };

  window.skLoadoutCopyAToB = function() {
    loadout.B = JSON.parse(JSON.stringify(loadout.A));
    saveLoadout();
    window.renderSkillingLoadoutTab();
  };

  window.skLoadoutImportTab1 = function(targetSide) {
    const side = targetSide || loadout.editSide;
    const dst = loadout[side];
    if (getBeltSlots(dst.beltBase) === 0) dst.beltBase = 20;
    dst.talismans[0] = window.state.current.slice(0, window.state.stars).map(l => ({ id: l.id, g: l.grade }));
    while (dst.talismans[0].length < 4) dst.talismans[0].push({ id: '', g: 1 });
    saveLoadout();
    window.renderSkillingLoadoutTab();
  };

  window.skLoadoutImportSim = function(targetSide) {
    if (window.sim?.pending) { alert(window.t('t5.alertPending')); return; }
    const side = targetSide || loadout.editSide;
    const dst = loadout[side];
    if (getBeltSlots(dst.beltBase) === 0) dst.beltBase = 20;
    dst.talismans[0] = window.sim.lines.slice(0, window.sim.stars).map(l => ({ id: l.id, g: l.grade }));
    while (dst.talismans[0].length < 4) dst.talismans[0].push({ id: '', g: 1 });
    saveLoadout();
    window.renderSkillingLoadoutTab();
    const tabBtn = document.querySelector('.tab-btn[data-tab="loadout"]');
    if (tabBtn) tabBtn.click();
  };

  window.skLoadoutClearSide = function() {
    const cur = loadout[loadout.editSide];
    loadout[loadout.editSide] = makeEmptySet(cur.beltBase, cur.beltEnh);
    saveLoadout();
    window.renderSkillingLoadoutTab();
  };

  window.skLoadoutSetView = function(view) {
    loadout.tableView = view;
    saveLoadout();
    window.renderSkillingLoadoutTab();
  };

  window.renderSkillingLoadoutTab = function() {
    const mount = document.getElementById('skLoadoutMount');
    if (!mount || !window.AFFIX_MAP) return;

    const evalA = evaluateSet(loadout.A);
    const evalB = evaluateSet(loadout.B);
    const side = loadout.editSide;
    const curSet = loadout[side];
    const curSlots = getBeltSlots(curSet.beltBase);

    // Sync side toggle buttons
    const btnA = document.getElementById('skEditBtnA');
    const btnB = document.getElementById('skEditBtnB');
    if (btnA) btnA.classList.toggle('active', side === 'A');
    if (btnB) btnB.classList.toggle('active', side === 'B');

    // Alerts for A & B
    let alerts = '';
    for (const [lbl, ev] of [['A', evalA], ['B', evalB]]) {
      if (ev.activeSlots === 0) {
        alerts += `<div class="banner warn">${window.t('sk6.noBeltWarn', { side: lbl })}</div>`;
      }
      if (ev.duplicateSps.length > 0) {
        const listStr = ev.duplicateSps.map(d =>
          `${window.tAffix(d.id)} (#${d.higherSlot} G${d.higherG} vs #${d.lowerSlot} G${d.lowerG})`
        ).join('、');
        alerts += `<div class="banner danger">${window.t('sk6.dupSpWarn', { side: lbl, list: listStr })}</div>`;
      }
      for (const sNum of ev.dupLineSlots) {
        alerts += `<div class="banner warn">${window.t('sk6.dupLineWarn', { side: lbl, slot: sNum })}</div>`;
      }
    }
    const alertEl = document.getElementById('skLoadoutAlerts');
    if (alertEl) alertEl.innerHTML = alerts;

    // Focus skill dropdown & KPIs
    const skSel = document.getElementById('skFocusSkillSelect');
    if (skSel) {
      skSel.innerHTML = window.SKILLING_SKILLS.map(sk =>
        `<option value="${sk.id}"${loadout.focusSkill === sk.id ? ' selected' : ''}>${sk.icon} ${window.tSkill(sk.id)}</option>`
      ).join('');
    }
    const fSk = window.SKILLING_SKILLS.find(s => s.id === loadout.focusSkill) || window.SKILLING_SKILLS[0];
    const fa = evalA.perSkill[fSk.id];
    const fb = evalB.perSkill[fSk.id];

    const kpiEl = document.getElementById('skLoadoutKpis');
    if (kpiEl) {
      const spListFor = ev => {
        const out = [];
        if (ev.perSkill[fSk.id].spFuncVal > 0) out.push(`${window.tAffix(fSk.sp)} ${fmtPctVal(ev.perSkill[fSk.id].spFuncVal)}`);
        if (ev.perSkill[fSk.id].spXpVal > 0) out.push(`${window.tAffix('sp_epiphany')} ${fmtPctVal(ev.perSkill[fSk.id].spXpVal)}`);
        return out.length ? out.join(' / ') : '—';
      };
      kpiEl.innerHTML = `
        <div class="kpi">
          <div class="k">${fSk.icon} ${window.tSkill(fSk.id)} · ${window.t('sk6.kpiSpeed')}</div>
          <div class="v">${fmtPctVal(fa.speed)} → <span style="color:var(--cyan);">${fmtPctVal(fb.speed)}</span></div>
          <div class="small-note">${window.t('sk6.colDiff')}: ${diffSpan(fb.speed - fa.speed)}</div>
        </div>
        <div class="kpi">
          <div class="k">${fSk.icon} ${window.tSkill(fSk.id)} · ${window.t('sk6.kpiEff')}</div>
          <div class="v">${fa.eff === null ? '—' : `${fmtPctVal(fa.eff)} → <span style="color:var(--cyan);">${fmtPctVal(fb.eff)}</span>`}</div>
          <div class="small-note">${fa.eff === null ? 'N/A' : `${window.t('sk6.colDiff')}: ${diffSpan(fb.eff - fa.eff)}`}</div>
        </div>
        <div class="kpi">
          <div class="k">${fSk.icon} ${window.tSkill(fSk.id)} · ${window.t('sk6.kpiXp')}</div>
          <div class="v">${fmtPctVal(fa.xp)} → <span style="color:var(--cyan);">${fmtPctVal(fb.xp)}</span></div>
          <div class="small-note">${window.t('sk6.colDiff')}: ${diffSpan(fb.xp - fa.xp)}</div>
        </div>
        <div class="kpi">
          <div class="k">${fSk.icon} ${window.tSkill(fSk.id)} · ${window.t('sk6.kpiSpec')}</div>
          <div class="v" style="font-size:0.9rem;color:#e9d5ff;">A: ${spListFor(evalA)}</div>
          <div class="small-note" style="color:var(--cyan);">B: ${spListFor(evalB)}</div>
        </div>`;
    }

    // Editor mount (Belt selector + 3 Talisman slot boxes)
    const beltOptsHtml = window.BELT_OPTIONS.map(o => {
      const lbl = o.base === 0
        ? window.t('ctrl.beltNone')
        : window.t('ctrl.beltSlotPow', { name: window.tItem(o.id), slots: o.slots, pct: o.base });
      return `<option value="${o.base}"${Number(curSet.beltBase) === Number(o.base) ? ' selected' : ''}>${lbl}</option>`;
    }).join('');
    const enhOptsHtml = Array.from({ length: 21 }, (_, lv) => {
      const m = (window.ENH_BONUS[lv] * 100).toFixed(1).replace(/\.0$/, '');
      return `<option value="${lv}"${Number(curSet.beltEnh) === lv ? ' selected' : ''}>+${lv}${lv > 0 ? ` (+${m}%)` : ''}</option>`;
    }).join('');
    const curPowPct = window.getBeltPowerPct(curSet.beltBase, curSet.beltEnh);

    const slotsHtml = [0, 1, 2].map(ti => {
      const isInactive = ti >= curSlots;
      return `
        <div class="tal-slot-box ${isInactive ? 'inactive-slot' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:700;color:${isInactive ? 'var(--muted)' : 'var(--green)'};font-size:0.86rem;">
              🪨 ${window.t('sk6.slotTitle', { n: ti + 1 })}
            </span>
            ${isInactive ? `<span class="small-note">${window.t('sk6.slotLocked')}</span>` : ''}
          </div>
          ${[0, 1, 2, 3].map(li => {
            const ln = curSet.talismans[ti][li];
            return `
              <div class="tal-mini-row">
                <select data-skl-slot="${ti},${li}" data-field="id">${window.buildAffixSelectHTML(ln.id, true)}</select>
                <select data-skl-slot="${ti},${li}" data-field="g">
                  ${[1,2,3,4,5,6].map(g => `<option value="${g}"${ln.g === g ? ' selected' : ''}>G${g}</option>`).join('')}
                </select>
              </div>`;
          }).join('')}
        </div>`;
    }).join('');

    mount.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:12px;">
        <span class="small-note" style="font-weight:700;color:var(--text);">${window.t('sk6.beltCfg', { side })}</span>
        <select id="sklBeltBase">${beltOptsHtml}</select>
        <select id="sklBeltEnh" ${Number(curSet.beltBase) <= 0 ? 'disabled' : ''}>${enhOptsHtml}</select>
        <span class="tag hot">${window.t('ctrl.beltPower', { pct: curPowPct.toFixed(2).replace(/\.?0+$/, '') })}</span>
      </div>
      <div class="loadout-slots-grid">${slotsHtml}</div>`;

    document.getElementById('sklBeltBase').addEventListener('change', e => {
      curSet.beltBase = Number(e.target.value) || 0;
      saveLoadout();
      window.renderSkillingLoadoutTab();
    });
    document.getElementById('sklBeltEnh').addEventListener('change', e => {
      curSet.beltEnh = Number(e.target.value) || 0;
      saveLoadout();
      window.renderSkillingLoadoutTab();
    });
    mount.querySelectorAll('[data-skl-slot]').forEach(sel => {
      sel.addEventListener('change', e => {
        const [ti, li] = e.target.dataset.sklSlot.split(',').map(Number);
        const f = e.target.dataset.field;
        curSet.talismans[ti][li][f] = f === 'g' ? Number(e.target.value) : e.target.value;
        saveLoadout();
        window.renderSkillingLoadoutTab();
      });
    });

    // All 10 skills summary table
    ['A', 'B', 'diff'].forEach(v => {
      const b = document.getElementById('skViewBtn_' + v);
      if (b) b.classList.toggle('active', loadout.tableView === v);
    });

    const all10Body = document.getElementById('skAll10Body');
    if (all10Body) {
      all10Body.innerHTML = window.SKILLING_SKILLS.map(sk => {
        const a = evalA.perSkill[sk.id];
        const b = evalB.perSkill[sk.id];
        const isFocus = sk.id === loadout.focusSkill;
        const rowStyle = isFocus ? 'style="background:rgba(52,211,153,0.08);"' : '';

        if (loadout.tableView === 'diff') {
          const spDiffParts = [];
          const dFunc = b.spFuncVal - a.spFuncVal;
          const dXp = b.spXpVal - a.spXpVal;
          if (Math.abs(dFunc) >= 0.005 || a.spFuncVal > 0 || b.spFuncVal > 0) {
            spDiffParts.push(`${window.tAffix(sk.sp)} ${diffSpan(dFunc)}`);
          }
          if (Math.abs(dXp) >= 0.005 || a.spXpVal > 0 || b.spXpVal > 0) {
            spDiffParts.push(`${window.tAffix('sp_epiphany')} ${diffSpan(dXp)}`);
          }
          return `<tr ${rowStyle}>
            <td><strong>${sk.icon} ${window.tSkill(sk.id)}</strong></td>
            <td class="num">${fmtPctVal(a.speed)} → ${fmtPctVal(b.speed)} (${diffSpan(b.speed - a.speed)})</td>
            <td class="num">${a.eff === null ? '—' : `${fmtPctVal(a.eff)} → ${fmtPctVal(b.eff)} (${diffSpan(b.eff - a.eff)})`}</td>
            <td class="num">${fmtPctVal(a.xp)} → ${fmtPctVal(b.xp)} (${diffSpan(b.xp - a.xp)})</td>
            <td class="small-note">${spDiffParts.length ? spDiffParts.join(' ｜ ') : '—'}</td>
          </tr>`;
        } else {
          const src = loadout.tableView === 'A' ? a : b;
          const spParts = [];
          if (src.spFuncVal > 0) spParts.push(`<span class="tag purple">${window.tAffix(sk.sp)} ${fmtPctVal(src.spFuncVal)}</span>`);
          if (src.spXpVal > 0) spParts.push(`<span class="tag purple">${window.tAffix('sp_epiphany')} ${fmtPctVal(src.spXpVal)}</span>`);
          return `<tr ${rowStyle}>
            <td><strong>${sk.icon} ${window.tSkill(sk.id)}</strong></td>
            <td class="num" style="color:${src.speed > 0 ? 'var(--cyan)' : 'var(--muted)'};font-weight:600;">${fmtPctVal(src.speed)}</td>
            <td class="num" style="color:${src.eff > 0 ? 'var(--green)' : 'var(--muted)'};font-weight:600;">${src.eff === null ? '—' : fmtPctVal(src.eff)}</td>
            <td class="num" style="color:${src.xp > 0 ? 'var(--gold)' : 'var(--muted)'};font-weight:600;">${fmtPctVal(src.xp)}</td>
            <td>${spParts.length ? spParts.join(' ') : '<span class="small-note">—</span>'}</td>
          </tr>`;
        }
      }).join('');
    }

    // Global + All 5 Unique modifiers breakdown (A vs B vs Diff)
    const globalBody = document.getElementById('skGlobalBody');
    if (globalBody) {
      const globalIds = [
        'skilling_speed', 'skilling_efficiency', 'skilling_xp',
        'skilling_rare_find', 'skilling_essence_find', 'skilling_challenge_success',
        'sp_abundance', 'sp_prosperity', 'sp_invigoration', 'sp_conservation', 'sp_epiphany'
      ];
      globalBody.innerHTML = globalIds.map(id => {
        const va = evalA.totals[id] || 0;
        const vb = evalB.totals[id] || 0;
        const isSp = id.startsWith('sp_');
        const desc = isSp ? `<div class="small-note" style="font-size:0.74rem;">${window.tAffixDesc(id)}</div>` : '';
        return `<tr>
          <td><strong style="color:${isSp ? '#e9d5ff' : 'var(--text)'};">${window.tAffix(id)}</strong>${desc}</td>
          <td class="num">${fmtPctVal(va)}</td>
          <td class="num" style="color:${vb !== va ? 'var(--cyan)' : 'var(--text)'};">${fmtPctVal(vb)}</td>
          <td class="num">${diffSpan(vb - va)}</td>
        </tr>`;
      }).join('');
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const skSel = document.getElementById('skFocusSkillSelect');
    if (skSel) {
      skSel.addEventListener('change', e => {
        loadout.focusSkill = e.target.value;
        saveLoadout();
        window.renderSkillingLoadoutTab();
      });
    }
  });
})();

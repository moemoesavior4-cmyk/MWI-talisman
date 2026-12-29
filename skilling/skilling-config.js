// ===================== SKILLING TALISMAN CONFIGURATION (EXACT 40 AFFIXES, WEIGHT 35.5) =====================
(function() {
  window.SKILLING_SKILLS = [
    { id: 'milking',        icon: '🥛', cat: 'gathering',  hasEff: true,  sp: 'sp_abundance' },
    { id: 'foraging',       icon: '🌿', cat: 'gathering',  hasEff: true,  sp: 'sp_abundance' },
    { id: 'woodcutting',    icon: '🪓', cat: 'gathering',  hasEff: true,  sp: 'sp_abundance' },
    { id: 'cheesesmithing', icon: '🧀', cat: 'production', hasEff: true,  sp: 'sp_prosperity' },
    { id: 'crafting',       icon: '🔨', cat: 'production', hasEff: true,  sp: 'sp_prosperity' },
    { id: 'tailoring',      icon: '🧵', cat: 'production', hasEff: true,  sp: 'sp_prosperity' },
    { id: 'cooking',        icon: '🍳', cat: 'consumable', hasEff: true,  sp: 'sp_invigoration' },
    { id: 'brewing',        icon: '🍵', cat: 'consumable', hasEff: true,  sp: 'sp_invigoration' },
    { id: 'alchemy',        icon: '⚗️', cat: 'alchemy',    hasEff: true,  sp: 'sp_conservation' },
    { id: 'enhancing',      icon: '✨', cat: 'enhancing',  hasEff: false, sp: 'sp_conservation' }
  ];

  const SKILLING_AFFIXES = [
    // Global Skilling Modifiers (6 normal)
    { id: 'skilling_speed',             g1: 1, unit: '%', sign: '+', w: 1, groupKey: 'global' },
    { id: 'skilling_efficiency',        g1: 1, unit: '%', sign: '+', w: 1, groupKey: 'global' },
    { id: 'skilling_xp',                g1: 1, unit: '%', sign: '+', w: 1, groupKey: 'global' },
    { id: 'skilling_rare_find',         g1: 3, unit: '%', sign: '+', w: 1, groupKey: 'global' },
    { id: 'skilling_essence_find',      g1: 5, unit: '%', sign: '+', w: 1, groupKey: 'global' },
    { id: 'skilling_challenge_success', g1: 1, unit: '%', sign: '+', w: 1, groupKey: 'global' },

    // 5 Special ✦ Modifiers (non-stackable, weight 0.1 each)
    { id: 'sp_abundance',    g1: 1, unit: '%', sign: '+', w: 0.1, special: true, groupKey: 'special' },
    { id: 'sp_prosperity',   g1: 3, unit: '%', sign: '+', w: 0.1, special: true, groupKey: 'special' },
    { id: 'sp_invigoration', g1: 3, unit: '%', sign: '+', w: 0.1, special: true, groupKey: 'special' },
    { id: 'sp_conservation', g1: 2, unit: '%', sign: '+', w: 0.1, special: true, groupKey: 'special' },
    { id: 'sp_epiphany',     g1: 1, unit: '%', sign: '+', w: 0.1, special: true, groupKey: 'special' },

    // Skill-Specific Speed (10 normal, +2% G1 -> +8% G6)
    { id: 'milking_speed',        g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'speed', skill: 'milking',        stat: 'speed' },
    { id: 'foraging_speed',       g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'speed', skill: 'foraging',       stat: 'speed' },
    { id: 'woodcutting_speed',    g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'speed', skill: 'woodcutting',    stat: 'speed' },
    { id: 'cheesesmithing_speed', g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'speed', skill: 'cheesesmithing', stat: 'speed' },
    { id: 'crafting_speed',       g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'speed', skill: 'crafting',       stat: 'speed' },
    { id: 'tailoring_speed',      g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'speed', skill: 'tailoring',      stat: 'speed' },
    { id: 'cooking_speed',        g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'speed', skill: 'cooking',        stat: 'speed' },
    { id: 'brewing_speed',        g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'speed', skill: 'brewing',        stat: 'speed' },
    { id: 'alchemy_speed',        g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'speed', skill: 'alchemy',        stat: 'speed' },
    { id: 'enhancing_speed',      g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'speed', skill: 'enhancing',      stat: 'speed' },

    // Skill-Specific Efficiency (9 normal, Enhancing has no efficiency)
    { id: 'milking_efficiency',        g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'eff', skill: 'milking',        stat: 'eff' },
    { id: 'foraging_efficiency',       g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'eff', skill: 'foraging',       stat: 'eff' },
    { id: 'woodcutting_efficiency',    g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'eff', skill: 'woodcutting',    stat: 'eff' },
    { id: 'cheesesmithing_efficiency', g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'eff', skill: 'cheesesmithing', stat: 'eff' },
    { id: 'crafting_efficiency',       g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'eff', skill: 'crafting',       stat: 'eff' },
    { id: 'tailoring_efficiency',      g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'eff', skill: 'tailoring',      stat: 'eff' },
    { id: 'cooking_efficiency',        g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'eff', skill: 'cooking',        stat: 'eff' },
    { id: 'brewing_efficiency',        g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'eff', skill: 'brewing',        stat: 'eff' },
    { id: 'alchemy_efficiency',        g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'eff', skill: 'alchemy',        stat: 'eff' },

    // Skill-Specific Experience (10 normal)
    { id: 'milking_xp',        g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'xp', skill: 'milking',        stat: 'xp' },
    { id: 'foraging_xp',       g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'xp', skill: 'foraging',       stat: 'xp' },
    { id: 'woodcutting_xp',    g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'xp', skill: 'woodcutting',    stat: 'xp' },
    { id: 'cheesesmithing_xp', g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'xp', skill: 'cheesesmithing', stat: 'xp' },
    { id: 'crafting_xp',       g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'xp', skill: 'crafting',       stat: 'xp' },
    { id: 'tailoring_xp',      g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'xp', skill: 'tailoring',      stat: 'xp' },
    { id: 'cooking_xp',        g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'xp', skill: 'cooking',        stat: 'xp' },
    { id: 'brewing_xp',        g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'xp', skill: 'brewing',        stat: 'xp' },
    { id: 'alchemy_xp',        g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'xp', skill: 'alchemy',        stat: 'xp' },
    { id: 'enhancing_xp',      g1: 2, unit: '%', sign: '+', w: 1, groupKey: 'xp', skill: 'enhancing',      stat: 'xp' },
  ];

  const GROUP_LABELS = {
    global:  ['🌍 全生活通用詞條', '🌍 全生活通用词条', '🌍 Global Skilling'],
    special: ['✦ 特殊詞條（不疊加）', '✦ 特殊词条（不叠加）', '✦ Unique Modifiers (Non-Stacking)'],
    speed:   ['⚡ 單科速度（+2%–+8%）', '⚡ 单科速度（+2%–+8%）', '⚡ Skill Speed (+2%–+8%)'],
    eff:     ['⚙️ 單科效率（+2%–+8%）', '⚙️ 单科效率（+2%–+8%）', '⚙️ Skill Efficiency (+2%–+8%)'],
    xp:      ['📈 單科經驗（+2%–+8%）', '📈 单科经验（+2%–+8%）', '📈 Skill Experience (+2%–+8%)'],
  };

  const GROUP_PRESETS = {
    all_skilling:        { label: ['🌍 全生活萬用套（10 科通用）', '🌍 全生活万用套（10 科通用）', '🌍 All-Round Skilling (Universal)'], skills: null },
    gathering_all:       { label: ['🌿 採集 3 科通用（擠奶/採摘/伐木）', '🌿 采集 3 科通用（挤奶/采摘/伐木）', '🌿 All Gathering (Milking/Foraging/WC)'], skills: ['milking','foraging','woodcutting'], sp: 'sp_abundance' },
    production_all:      { label: ['🔨 製造 3 科通用（鍛造/製作/縫紉）', '🔨 制造 3 科通用（锻造/制作/缝纫）', '🔨 All Production (Cheese/Craft/Tailor)'], skills: ['cheesesmithing','crafting','tailoring'], sp: 'sp_prosperity' },
    consumable_all:      { label: ['🍳 飲食 2 科通用（烹飪/沖泡）', '🍳 饮食 2 科通用（烹饪/冲泡）', '🍳 Cooking & Brewing'], skills: ['cooking','brewing'], sp: 'sp_invigoration' },
    alchemy_enhancing:   { label: ['⚗️ 煉金 ＆ 強化通用', '⚗️ 炼金 ＆ 强化通用', '⚗️ Alchemy & Enhancing'], skills: ['alchemy','enhancing'], sp: 'sp_conservation' },
    labyrinth_challenge: { label: ['🧩 迷宮挑戰專用（挑戰成功率）', '🧩 迷宫挑战专用（挑战成功率）', '🧩 Labyrinth Challenge Focus'], skills: null, labyrinth: true },
  };

  const PREF_MODES = [
    { id: 'balanced', label: ['⚖️ 均衡', '⚖️ 均衡', '⚖️ Balanced'] },
    { id: 'output',   label: ['⚡ 速度/效率優先', '⚡ 速度/效率优先', '⚡ Speed & Output'] },
    { id: 'xp',       label: ['📈 衝等經驗優先', '📈 冲等经验优先', '📈 XP Leveling'] },
    { id: 'rare',     label: ['✨ 稀有/精華/挑戰', '✨ 稀有/精华/挑战', '✨ Rare / Essence / Chal.'] },
  ];

  function getL(arr) { return arr[window.getLangIdx()] || arr[0]; }

  function buildSkillingWeights(presetId, prefMode = 'balanced') {
    const w = {};
    // Preference multipliers for speed / eff / xp / rare / ess / chal / funcSp / xpSp
    const prefProfiles = {
      balanced: { gSpd: 90, gEff: 90, gXp: 72, sSpd: 100, sEff: 100, sXp: 82, rare: 70, ess: 65, chal: 45, spFunc: 165, spXp: 140 },
      output:   { gSpd: 92, gEff: 92, gXp: 25, sSpd: 100, sEff: 100, sXp: 35, rare: 65, ess: 60, chal: 30, spFunc: 175, spXp: 70  },
      xp:       { gSpd: 85, gEff: 85, gXp: 95, sSpd: 92,  sEff: 92,  sXp: 100,rare: 35, ess: 40, chal: 25, spFunc: 110, spXp: 175 },
      rare:     { gSpd: 85, gEff: 85, gXp: 50, sSpd: 90,  sEff: 90,  sXp: 55, rare: 100,ess: 100,chal: 95, spFunc: 145, spXp: 120 },
    };
    const p = prefProfiles[prefMode] || prefProfiles.balanced;

    if (presetId === 'all_skilling') {
      w.skilling_speed = Math.min(100, p.gSpd + 10);
      w.skilling_efficiency = Math.min(100, p.gEff + 10);
      w.skilling_xp = Math.min(100, p.gXp + 15);
      w.skilling_rare_find = Math.min(100, p.rare + 15);
      w.skilling_essence_find = Math.min(100, p.ess + 15);
      w.skilling_challenge_success = Math.min(100, p.chal + 20);
      w.sp_epiphany = p.spXp;
      w.sp_abundance = Math.round(p.spFunc * 0.85);
      w.sp_prosperity = Math.round(p.spFunc * 0.85);
      w.sp_invigoration = Math.round(p.spFunc * 0.78);
      w.sp_conservation = Math.round(p.spFunc * 0.9);
      return w;
    }

    if (presetId === 'labyrinth_challenge') {
      w.skilling_challenge_success = 100;
      w.skilling_speed = 92;
      w.skilling_efficiency = 92;
      w.skilling_rare_find = 75;
      w.skilling_essence_find = 70;
      w.skilling_xp = 65;
      w.sp_epiphany = 140;
      w.sp_conservation = 135;
      w.sp_abundance = 130;
      w.sp_prosperity = 130;
      w.sp_invigoration = 120;
      return w;
    }

    // Group presets (gathering_all, production_all, consumable_all, alchemy_enhancing)
    if (GROUP_PRESETS[presetId] && GROUP_PRESETS[presetId].skills) {
      const gp = GROUP_PRESETS[presetId];
      w.skilling_speed = p.gSpd;
      w.skilling_efficiency = p.gEff;
      w.skilling_xp = p.gXp;
      w.skilling_rare_find = p.rare;
      w.skilling_essence_find = p.ess;
      w.skilling_challenge_success = p.chal;
      for (const skId of gp.skills) {
        const sk = window.SKILLING_SKILLS.find(x => x.id === skId);
        w[skId + '_speed'] = p.sSpd;
        if (sk && sk.hasEff) w[skId + '_efficiency'] = p.sEff;
        w[skId + '_xp'] = p.sXp;
      }
      if (gp.sp) w[gp.sp] = p.spFunc;
      w.sp_epiphany = p.spXp;
      return w;
    }

    // Single Skill Specialization (any of the 10 official skills!)
    const sk = window.SKILLING_SKILLS.find(x => x.id === presetId);
    if (sk) {
      w[sk.id + '_speed'] = p.sSpd;
      if (sk.hasEff) w[sk.id + '_efficiency'] = p.sEff;
      w[sk.id + '_xp'] = p.sXp;
      w.skilling_speed = p.gSpd;
      if (sk.hasEff) w.skilling_efficiency = p.gEff;
      w.skilling_xp = p.gXp;
      w.skilling_rare_find = p.rare;
      w.skilling_essence_find = p.ess;
      w.skilling_challenge_success = p.chal;
      w[sk.sp] = p.spFunc;
      w.sp_epiphany = p.spXp;
      return w;
    }
    return buildSkillingWeights('all_skilling', prefMode);
  }

  function getBuildLabel(st) {
    const id = st.buildPreset;
    if (GROUP_PRESETS[id]) return getL(GROUP_PRESETS[id].label);
    const sk = window.SKILLING_SKILLS.find(x => x.id === id);
    if (sk) return `${sk.icon} ${window.tSkill(sk.id)}`;
    return getL(GROUP_PRESETS.all_skilling.label);
  }

  function renderPresetOptions() {
    const g1Lbl = getL(['🌍 綜合／大類預設', '🌍 综合／大类预设', '🌍 Universal & Group Presets']);
    const g2Lbl = getL(['🎯 10 大生活單科專精', '🎯 10 大生活单科专精', '🎯 All 10 Single-Skill Presets']);
    let html = `<optgroup label="${g1Lbl}">`;
    for (const [id, meta] of Object.entries(GROUP_PRESETS)) {
      html += `<option value="${id}">${getL(meta.label)}</option>`;
    }
    html += `</optgroup><optgroup label="${g2Lbl}">`;
    for (const sk of window.SKILLING_SKILLS) {
      const spName = window.tAffix(sk.sp);
      const isEn = window.getLang() === 'en';
      html += `<option value="${sk.id}">${sk.icon} ${window.tSkill(sk.id)}${isEn ? ` (${spName})` : `（${spName}）`}</option>`;
    }
    html += `</optgroup>`;
    return html;
  }

  function renderPrefButtons() {
    const wrap = document.getElementById('prefModeBar');
    if (!wrap) return;
    wrap.innerHTML = `<span class="small-note" style="margin-right:2px;">${window.t('ctrl.prefLabel')}</span>` +
      PREF_MODES.map(m => `<button class="pref-btn ${window.state.prefMode === m.id ? 'active' : ''}" data-pref="${m.id}">${getL(m.label)}</button>`).join('');
    wrap.querySelectorAll('.pref-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.state.prefMode = btn.dataset.pref;
        window.state.weights = buildSkillingWeights(window.state.buildPreset, window.state.prefMode);
        window.renderWeightEditor();
        window.saveState();
        window.renderAll();
      });
    });
  }

  window.SKILLING_MODE_CONFIG = {
    mode: 'skilling',
    storageKey: 'mwi_talisman_skilling_v1',
    affixes: SKILLING_AFFIXES,
    groupLabels: GROUP_LABELS,
    defaultPreset: 'all_skilling',
    defaultPrefMode: 'balanced',
    defaultOddsSpecials: ['sp_abundance', 'sp_prosperity', 'sp_invigoration', 'sp_conservation', 'sp_epiphany'],
    plannerT0Count: 4,
    plannerSweetK: 7,
    oddsFocusK: 7,
    defaultCurrent: [
      { id: 'skilling_speed',      grade: 3, locked: false },
      { id: 'skilling_efficiency', grade: 2, locked: false },
      { id: 'milking_xp',          grade: 1, locked: false },
      { id: 'cooking_efficiency',  grade: 1, locked: false },
    ],
    defaultNewRoll: [
      { id: 'skilling_speed',      grade: 3, locked: false },
      { id: 'skilling_efficiency', grade: 3, locked: false },
      { id: 'skilling_rare_find',  grade: 2, locked: false },
      { id: 'skilling_xp',         grade: 1, locked: false },
    ],
    defaultFocusIds: [
      'skilling_speed', 'skilling_efficiency', 'skilling_xp',
      'skilling_rare_find', 'skilling_essence_find', 'skilling_challenge_success'
    ],
    isValidPreset: id => Boolean(GROUP_PRESETS[id] || window.SKILLING_SKILLS.some(s => s.id === id)),
    getPresetWeights: buildSkillingWeights,
    renderPresetOptions,
    getBuildLabel,
    getHeaderBadge: st => {
      const pref = PREF_MODES.find(m => m.id === st.prefMode);
      return `${getBuildLabel(st)} · ${pref ? getL(pref.label) : ''}`;
    },
    onSyncExtraControls: () => {
      renderPrefButtons();
    },
    examples: {
      fresh4: {
        stars: 4, goal: 'budget',
        lines: [
          { id: 'milking_xp', grade: 2, locked: false },
          { id: 'cooking_speed', grade: 1, locked: false },
          { id: 'tailoring_xp', grade: 1, locked: false },
          { id: 'brewing_efficiency', grade: 1, locked: false }
        ]
      },
      g6junk: {
        stars: 4, goal: 'g6normal',
        lines: [
          { id: 'cooking_xp', grade: 6, locked: false },
          { id: 'woodcutting_speed', grade: 4, locked: false },
          { id: 'foraging_xp', grade: 3, locked: false },
          { id: 'alchemy_xp', grade: 2, locked: false }
        ]
      },
      sp1: {
        stars: 4, goal: 'g6special',
        lines: [
          { id: 'sp_conservation', grade: 1, locked: false },
          { id: 'skilling_speed', grade: 2, locked: false },
          { id: 'foraging_xp', grade: 1, locked: false },
          { id: 'cooking_efficiency', grade: 1, locked: false }
        ]
      },
      sp5: {
        stars: 4, goal: 'g6special',
        lines: [
          { id: 'sp_epiphany', grade: 5, locked: false },
          { id: 'skilling_speed', grade: 3, locked: false },
          { id: 'skilling_efficiency', grade: 2, locked: false },
          { id: 'skilling_rare_find', grade: 2, locked: false }
        ]
      }
    },
    autoConds: [
      {
        id: 'any_sp5',
        label: () => {
          const isEn = window.getLang() === 'en';
          const isZh = window.getLang() === 'zh';
          return isEn
            ? '🌟 Roll ANY ✦ Unique (all 5 skilling uniques)'
            : (isZh ? '🌟 洗出任一生活特殊 ✦（5 选 1 全部特殊）' : '🌟 洗出任一生活特殊 ✦（5 選 1 全部特殊）');
        },
        check: lines => lines.some(l => l.id.startsWith('sp_'))
      },
      { id: 'sp_abundance',    label: () => `🌟 ${window.tAffix('sp_abundance')}`,    check: lines => lines.some(l => l.id === 'sp_abundance') },
      { id: 'sp_prosperity',   label: () => `🌟 ${window.tAffix('sp_prosperity')}`,   check: lines => lines.some(l => l.id === 'sp_prosperity') },
      { id: 'sp_invigoration', label: () => `🌟 ${window.tAffix('sp_invigoration')}`, check: lines => lines.some(l => l.id === 'sp_invigoration') },
      { id: 'sp_conservation', label: () => `🌟 ${window.tAffix('sp_conservation')}`, check: lines => lines.some(l => l.id === 'sp_conservation') },
      { id: 'sp_epiphany',     label: () => `🌟 ${window.tAffix('sp_epiphany')}`,     check: lines => lines.some(l => l.id === 'sp_epiphany') },
      { id: 'any_g6',          label: ['🔥 洗出至少 1 條 G6', '🔥 洗出至少 1 条 G6', '🔥 At least 1× unlocked G6'] },
      { id: 'g4_g3',           label: ['⭐ 洗出 G4 + G3 以上等級模板', '⭐ 洗出 G4 + G3 以上等级模板', '⭐ G4 + G3 (or better) grade base'] },
      { id: 'build_3',         label: ['🎯 洗出至少 3 條本流派有效詞條（權重≥60）', '🎯 洗出至少 3 条本流派有效词条（权重≥60）', '🎯 ≥3 useful build lines (weight ≥ 60)'] },
      { id: 'build_4',         label: ['💎 洗出 4 條全本流派有效詞條（權重≥60）', '💎 洗出 4 条全本流派有效词条（权重≥60）', '💎 All 4 useful build lines (weight ≥ 60)'] },
      { id: 'attune_sp_up1',   label: ['📈（調諧專用）把目前 ✦ 詞條墊高 +1 級', '📈（调谐专用）把当前 ✦ 词条垫高 +1 级', '📈 (Attunement) Push ✦ Unique +1 grade'] },
      { id: 'attune_sp_g6',    label: ['📈（調諧專用）把目前 ✦ 詞條一路墊到 G6', '📈（调谐专用）把当前 ✦ 词条一路垫到 G6', '📈 (Attunement) Push ✦ Unique all the way to G6'] },
      { id: 'exch_g6_to_sp',   label: ['🔀（置換專用）把 G6 甩到目前 ✦ 詞條頭上', '🔀（置换专用）把 G6 甩到当前 ✦ 词条头上', '🔀 (Exchange) Land G6 onto ✦ Unique'] },
    ],
    onRenderTab6: () => {
      if (typeof window.renderSkillingLoadoutTab === 'function') window.renderSkillingLoadoutTab();
    }
  };
})();

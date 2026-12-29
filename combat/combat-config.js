// ===================== COMBAT TALISMAN CONFIGURATION (EXACT 48 AFFIXES, WEIGHT 42.6) =====================
(function() {
  const COMBAT_AFFIXES = [
    // Core Offense Affixes
    { id: 'ability_dmg',   g1: 1,    unit: '%', sign: '+', w: 1, groupKey: 'core' },
    { id: 'cast_speed',    g1: 1,    unit: '%', sign: '+', w: 1, groupKey: 'core' },
    { id: 'elem_amp',      g1: 2,    unit: '%', sign: '+', w: 1, groupKey: 'core' },
    { id: 'magic_dmg',     g1: 3,    unit: '%', sign: '+', w: 1, groupKey: 'core' },
    { id: 'ability_haste', g1: 1,    unit: '',  sign: '+', w: 1, groupKey: 'core' },
    { id: 'crit_rate',     g1: 0.6,  unit: '%', sign: '+', w: 1, groupKey: 'core' },
    { id: 'crit_dmg',      g1: 1.5,  unit: '%', sign: '+', w: 1, groupKey: 'core' },
    { id: 'elem_pen',      g1: 2,    unit: '%', sign: '+', w: 1, groupKey: 'core' },
    { id: 'magic_acc',     g1: 8,    unit: '%', sign: '+', w: 1, groupKey: 'core' },

    // Special ✦ (non-stackable, weight 0.1 each)
    { id: 'sp_echo',       g1: 3,    unit: '%', sign: '+', w: 0.1, special: true, groupKey: 'special' },
    { id: 'sp_punish',     g1: 2,    unit: '%', sign: '+', w: 0.1, special: true, groupKey: 'special' },
    { id: 'sp_shred',      g1: 4,    unit: '%', sign: '+', w: 0.1, special: true, groupKey: 'special' },
    { id: 'sp_overkill',   g1: 10,   unit: '%', sign: '+', w: 0.1, special: true, groupKey: 'special' },
    { id: 'sp_fortify',    g1: 1,    unit: '%', sign: '+', w: 0.1, special: true, groupKey: 'special' },
    { id: 'sp_stability',  g1: 3,    unit: '%', sign: '+', w: 0.1, special: true, groupKey: 'special' },

    // Farming & XP
    { id: 'drop_rate',     g1: 1,    unit: '%', sign: '+', w: 1, groupKey: 'farm' },
    { id: 'rare_find',     g1: 3,    unit: '%', sign: '+', w: 1, groupKey: 'farm' },
    { id: 'combat_xp',     g1: 1,    unit: '%', sign: '+', w: 1, groupKey: 'farm' },
    { id: 'magic_xp',      g1: 1.5,  unit: '%', sign: '+', w: 1, groupKey: 'farm' },
    { id: 'int_xp',        g1: 1.5,  unit: '%', sign: '+', w: 1, groupKey: 'farm' },
    { id: 'stam_xp',       g1: 1.5,  unit: '%', sign: '+', w: 1, groupKey: 'farm' },
    { id: 'atk_xp',        g1: 1.5,  unit: '%', sign: '+', w: 1, groupKey: 'farm' },
    { id: 'def_xp',        g1: 1.5,  unit: '%', sign: '+', w: 1, groupKey: 'farm' },
    { id: 'melee_xp',      g1: 1.5,  unit: '%', sign: '+', w: 1, groupKey: 'farm' },
    { id: 'ranged_xp',     g1: 1.5,  unit: '%', sign: '+', w: 1, groupKey: 'farm' },

    // Utility / Defensive / Physical
    { id: 'auto_dmg',      g1: 1.5,  unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'atk_speed',     g1: 1,    unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'dmg_taken',     g1: 0.5,  unit: '%', sign: '-', w: 1, groupKey: 'util' },
    { id: 'max_hp',        g1: 20,   unit: '',  sign: '+', w: 1, groupKey: 'util' },
    { id: 'max_mp',        g1: 20,   unit: '',  sign: '+', w: 1, groupKey: 'util' },
    { id: 'mp_regen',      g1: 0.03, unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'hp_regen',      g1: 0.03, unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'armor',         g1: 3,    unit: '',  sign: '+', w: 1, groupKey: 'util' },
    { id: 'elem_res',      g1: 3,    unit: '',  sign: '+', w: 1, groupKey: 'util' },
    { id: 'tenacity',      g1: 6,    unit: '',  sign: '+', w: 1, groupKey: 'util' },
    { id: 'magic_eva',     g1: 8,    unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'melee_eva',     g1: 8,    unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'ranged_eva',    g1: 8,    unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'melee_acc',     g1: 8,    unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'ranged_acc',    g1: 8,    unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'melee_dmg',     g1: 3,    unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'ranged_dmg',    g1: 3,    unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'def_dmg',       g1: 3,    unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'phys_amp',      g1: 1,    unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'heal_amp',      g1: 1,    unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'armor_pen',     g1: 2,    unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'thorns',        g1: 0.5,  unit: '%', sign: '+', w: 1, groupKey: 'util' },
    { id: 'threat',        g1: 4,    unit: '',  sign: '+', w: 1, groupKey: 'util' },
  ];

  const GROUP_LABELS = {
    core:    ['⚔️ 核心輸出詞條', '⚔️ 核心输出词条', '⚔️ Core Offense'],
    special: ['✦ 特殊詞條（不疊加）', '✦ 特殊词条（不叠加）', '✦ Unique Modifiers (Non-Stacking)'],
    farm:    ['💰 刷寶與經驗', '💰 刷宝与经验', '💰 Farming & Experience'],
    util:    ['🛡️ 生存與物理／其他詞條', '🛡️ 生存与物理／其他词条', '🛡️ Defense, Physical & Utility'],
  };

  const PRESET_WEIGHTS = {
    fire_general: {
      ability_dmg: 100, cast_speed: 100, elem_amp: 100, magic_dmg: 95, ability_haste: 90,
      crit_rate: 85, crit_dmg: 80, elem_pen: 80, magic_acc: 70,
      drop_rate: 45, rare_find: 45, combat_xp: 20, magic_xp: 15, int_xp: 15,
      auto_dmg: 25, atk_speed: 20, dmg_taken: 20, mp_regen: 15, max_mp: 10,
      sp_echo: 160, sp_punish: 150, sp_shred: 120, sp_overkill: 95, sp_fortify: 15, sp_stability: 10
    },
    fire_boss: {
      ability_dmg: 100, cast_speed: 100, elem_amp: 100, magic_dmg: 95, elem_pen: 95,
      ability_haste: 92, crit_rate: 88, crit_dmg: 85, magic_acc: 85,
      dmg_taken: 35, armor: 15, elem_res: 15, max_hp: 15, mp_regen: 15,
      drop_rate: 30, rare_find: 40,
      sp_echo: 165, sp_punish: 165, sp_shred: 135, sp_overkill: 35, sp_fortify: 30, sp_stability: 5
    },
    fire_farm: {
      ability_dmg: 95, cast_speed: 95, elem_amp: 95, magic_dmg: 90, ability_haste: 85,
      drop_rate: 100, rare_find: 100, crit_rate: 75, crit_dmg: 70, magic_acc: 55, elem_pen: 50,
      combat_xp: 45, magic_xp: 35, int_xp: 35,
      sp_echo: 150, sp_overkill: 135, sp_punish: 110, sp_shred: 85, sp_fortify: 10, sp_stability: 10
    },
    ranged_bow: {
      ranged_dmg: 100, atk_speed: 100, crit_dmg: 100, auto_dmg: 96, phys_amp: 95,
      crit_rate: 90, armor_pen: 85, ability_dmg: 80, ranged_acc: 78, ability_haste: 70,
      cast_speed: 35, drop_rate: 45, rare_find: 45, dmg_taken: 20,
      sp_punish: 165, sp_shred: 150, sp_stability: 135, sp_overkill: 115, sp_echo: 95, sp_fortify: 15
    },
    ranged_crossbow: {
      ranged_dmg: 100, crit_dmg: 100, phys_amp: 96, atk_speed: 95, auto_dmg: 92,
      crit_rate: 90, armor_pen: 90, ability_dmg: 85, ranged_acc: 80, ability_haste: 75,
      cast_speed: 40, drop_rate: 45, rare_find: 45, dmg_taken: 25,
      sp_punish: 165, sp_shred: 155, sp_stability: 130, sp_overkill: 115, sp_echo: 100, sp_fortify: 20
    },
    melee_dps: {
      melee_dmg: 100, atk_speed: 100, auto_dmg: 98, phys_amp: 95, crit_rate: 90,
      crit_dmg: 90, armor_pen: 85, ability_dmg: 82, melee_acc: 80, ability_haste: 72,
      dmg_taken: 30, armor: 20, drop_rate: 45, rare_find: 45,
      sp_punish: 165, sp_stability: 140, sp_shred: 135, sp_overkill: 120, sp_echo: 95, sp_fortify: 35
    },
    melee_tank: {
      def_dmg: 100, armor: 95, dmg_taken: 95, phys_amp: 90, auto_dmg: 85,
      atk_speed: 85, melee_dmg: 80, elem_res: 80, max_hp: 75, thorns: 75, tenacity: 70,
      armor_pen: 65, melee_acc: 65, crit_rate: 55, crit_dmg: 55,
      sp_fortify: 155, sp_punish: 145, sp_stability: 120, sp_shred: 100, sp_overkill: 60, sp_echo: 65
    }
  };

  const BUILD_META = {
    fire_general: {
      opt:   ['🔥 法師（火／水／自然輸出）', '🔥 法师（火／水／自然输出）', '🔥 Mage (Fire / Water / Nature DPS)'],
      label: ['🔥 法師輸出', '🔥 法师输出', '🔥 Mage DPS'],
      badge: ['🔥 法師（輸出）', '🔥 法师（输出）', '🔥 Mage (DPS)']
    },
    fire_boss: {
      opt:   ['🔥 法師（打王／副本特化）', '🔥 法师（打王／副本特化）', '🔥 Mage (Boss / Dungeon)'],
      label: ['🔥 法師打王', '🔥 法师打王', '🔥 Mage Boss'],
      badge: ['🔥 法師（打王／副本）', '🔥 法师（打王／副本）', '🔥 Mage (Boss / Dungeon)']
    },
    ranged_bow: {
      opt:   ['🏹 遠程（弓 — 雙手高暴擊）', '🏹 远程（弓 — 双手高暴击）', '🏹 Ranged (Bow — 2H Crit)'],
      label: ['🏹 遠程（弓）', '🏹 远程（弓）', '🏹 Ranged (Bow)'],
      badge: ['🏹 遠程（弓）', '🏹 远程（弓）', '🏹 Ranged (Bow)']
    },
    ranged_crossbow: {
      opt:   ['🎯 遠程（弩 — 單手＋副手）', '🎯 远程（弩 — 单手＋副手）', '🎯 Ranged (Crossbow — 1H + Offhand)'],
      label: ['🎯 遠程（弩）', '🎯 远程（弩）', '🎯 Ranged (Crossbow)'],
      badge: ['🎯 遠程（弩）', '🎯 远程（弩）', '🎯 Ranged (Crossbow)']
    },
    melee_dps: {
      opt:   ['⚔️ 近戰（刺／斬／鈍器輸出）', '⚔️ 近战（刺／斩／钝器输出）', '⚔️ Melee (Stab / Slash / Smash DPS)'],
      label: ['⚔️ 近戰輸出', '⚔️ 近战输出', '⚔️ Melee DPS'],
      badge: ['⚔️ 近戰（輸出）', '⚔️ 近战（输出）', '⚔️ Melee (DPS)']
    },
    melee_tank: {
      opt:   ['🛡️ 近戰（盾反／防禦傷害）', '🛡️ 近战（盾反／防御伤害）', '🛡️ Melee (Bulwark / Tank)'],
      label: ['🛡️ 近戰坦反', '🛡️ 近战坦反', '🛡️ Melee Tank'],
      badge: ['🛡️ 近戰（盾反／防傷）', '🛡️ 近战（盾反／防伤）', '🛡️ Melee (Bulwark / Tank)']
    },
    fire_farm: {
      opt:   ['💰 刷寶掛機（高掉落＋稀有）', '💰 刷宝挂机（高掉落＋稀有）', '💰 Loot Farming (Drop + Rare Find)'],
      label: ['💰 刷寶掛機', '💰 刷宝挂机', '💰 Loot Farm'],
      badge: ['💰 刷寶掛機', '💰 刷宝挂机', '💰 Loot Farming']
    }
  };

  function getL(arr) { return arr[window.getLangIdx()] || arr[0]; }
  const sp4Set = new Set(['sp_punish','sp_overkill','sp_echo','sp_shred']);

  window.COMBAT_MODE_CONFIG = {
    mode: 'combat',
    storageKey: 'mwi_talisman_advisor_v3',
    affixes: COMBAT_AFFIXES,
    groupLabels: GROUP_LABELS,
    defaultPreset: 'fire_general',
    defaultOddsSpecials: ['sp_punish', 'sp_overkill', 'sp_echo', 'sp_shred'],
    plannerT0Count: 4,
    plannerSweetK: 8,
    oddsFocusK: 8,
    defaultCurrent: [
      { id: 'ability_dmg', grade: 3, locked: false },
      { id: 'elem_amp',    grade: 2, locked: false },
      { id: 'melee_acc',   grade: 1, locked: false },
      { id: 'armor',       grade: 1, locked: false },
    ],
    defaultNewRoll: [
      { id: 'ability_dmg', grade: 3, locked: false },
      { id: 'cast_speed',  grade: 3, locked: false },
      { id: 'magic_dmg',   grade: 2, locked: false },
      { id: 'threat',      grade: 1, locked: false },
    ],
    defaultFocusIds: ['ability_dmg','cast_speed','elem_amp','magic_dmg','ability_haste','crit_rate','crit_dmg','elem_pen'],
    isValidPreset: id => Boolean(PRESET_WEIGHTS[id]),
    getPresetWeights: id => ({ ...(PRESET_WEIGHTS[id] || PRESET_WEIGHTS.fire_general) }),
    renderPresetOptions: () => Object.entries(BUILD_META)
      .map(([id, m]) => `<option value="${id}">${getL(m.opt)}</option>`).join(''),
    getBuildLabel: st => getL(BUILD_META[st.buildPreset]?.label || BUILD_META.fire_general.label),
    getHeaderBadge: st => getL(BUILD_META[st.buildPreset]?.badge || BUILD_META.fire_general.badge),
    examples: {
      fresh4: {
        stars: 4, goal: 'budget',
        lines: [
          { id: 'melee_acc', grade: 2, locked: false },
          { id: 'armor', grade: 1, locked: false },
          { id: 'thorns', grade: 1, locked: false },
          { id: 'ranged_xp', grade: 1, locked: false }
        ]
      },
      g6junk: {
        stars: 4, goal: 'g6normal',
        lines: [
          { id: 'melee_eva', grade: 6, locked: false },
          { id: 'threat', grade: 4, locked: false },
          { id: 'max_hp', grade: 3, locked: false },
          { id: 'ranged_dmg', grade: 2, locked: false }
        ]
      },
      sp1: {
        stars: 4, goal: 'g6special',
        lines: [
          { id: 'sp_echo', grade: 1, locked: false },
          { id: 'armor', grade: 2, locked: false },
          { id: 'melee_acc', grade: 1, locked: false },
          { id: 'thorns', grade: 1, locked: false }
        ]
      },
      sp5: {
        stars: 4, goal: 'g6special',
        lines: [
          { id: 'sp_echo', grade: 5, locked: false },
          { id: 'ability_dmg', grade: 3, locked: false },
          { id: 'elem_amp', grade: 2, locked: false },
          { id: 'max_hp', grade: 1, locked: false }
        ]
      }
    },
    autoConds: [
      {
        id: 'any_sp4',
        label: () => {
          const names = ['sp_punish','sp_overkill','sp_echo','sp_shred'].map(id => window.tAffix(id)).join(' / ');
          const isEn = window.getLang() === 'en';
          const isZh = window.getLang() === 'zh';
          return isEn ? `🌟 Any Top 4 ✦: ${names}` : (isZh ? `🌟 洗出任一：${names}` : `🌟 洗出任一：${names}`);
        },
        check: lines => lines.some(l => sp4Set.has(l.id))
      },
      { id: 'sp_echo',     label: () => `🌟 ${window.tAffix('sp_echo')}`,     check: lines => lines.some(l => l.id === 'sp_echo') },
      { id: 'sp_punish',   label: () => `🌟 ${window.tAffix('sp_punish')}`,   check: lines => lines.some(l => l.id === 'sp_punish') },
      { id: 'sp_overkill', label: () => `🌟 ${window.tAffix('sp_overkill')}`, check: lines => lines.some(l => l.id === 'sp_overkill') },
      { id: 'sp_shred',    label: () => `🌟 ${window.tAffix('sp_shred')}`,    check: lines => lines.some(l => l.id === 'sp_shred') },
      { id: 'sp_stability',label: () => `🌟 ${window.tAffix('sp_stability')}`,check: lines => lines.some(l => l.id === 'sp_stability') },
      { id: 'sp_fortify',  label: () => `🌟 ${window.tAffix('sp_fortify')}`,  check: lines => lines.some(l => l.id === 'sp_fortify') },
      { id: 'any_g6',      label: ['🔥 洗出至少 1 條 G6', '🔥 洗出至少 1 条 G6', '🔥 At least 1× unlocked G6'] },
      { id: 'g4_g3',       label: ['⭐ 洗出 G4 + G3 以上等級模板', '⭐ 洗出 G4 + G3 以上等级模板', '⭐ G4 + G3 (or better) grade base'] },
      { id: 'build_3',     label: ['🎯 洗出至少 3 條本流派有效詞條（權重≥60）', '🎯 洗出至少 3 条本流派有效词条（权重≥60）', '🎯 ≥3 useful build lines (weight ≥ 60)'] },
      { id: 'build_4',     label: ['💎 洗出 4 條全本流派有效詞條（權重≥60）', '💎 洗出 4 条全本流派有效词条（权重≥60）', '💎 All 4 useful build lines (weight ≥ 60)'] },
      { id: 'attune_sp_up1', label: ['📈（調諧專用）把目前 ✦ 詞條墊高 +1 級', '📈（调谐专用）把当前 ✦ 词条垫高 +1 级', '📈 (Attunement) Push ✦ Unique +1 grade'] },
      { id: 'attune_sp_g6',  label: ['📈（調諧專用）把目前 ✦ 詞條一路墊到 G6', '📈（调谐专用）把当前 ✦ 词条一路垫到 G6', '📈 (Attunement) Push ✦ Unique all the way to G6'] },
      { id: 'exch_g6_to_sp', label: ['🔀（置換專用）把 G6 甩到目前 ✦ 詞條頭上', '🔀（置换专用）把 G6 甩到当前 ✦ 词条头上', '🔀 (Exchange) Land G6 onto ✦ Unique'] },
    ],
    onRenderTab6: costs => {
      if (typeof window.renderDpsTab === 'function') window.renderDpsTab(costs);
    }
  };
})();

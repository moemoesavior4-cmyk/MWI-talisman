// ===================== COMBAT TAB 6: STEADY-STATE DPS COMPARATOR (TRILINGUAL) =====================
(function() {
  const EQ_SLOTS = [
    'main_hand', 'off_hand', 'head', 'body', 'legs', 'hands', 'feet',
    'back', 'neck', 'earrings', 'ring', 'trinket', 'pouch', 'belt'
  ];

  const COMBAT_COFFEES = {
    '': { buffs: {} },
    magic_coffee:              { buffs: { magicLevelF: 1, magicLevelR: 0.08 },   desc: ['+1 / +8% 魔法', '+1 / +8% 魔法', '+1 / +8% Magic'] },
    super_magic_coffee:        { buffs: { magicLevelF: 2, magicLevelR: 0.16 },   desc: ['+2 / +16% 魔法', '+2 / +16% 魔法', '+2 / +16% Magic'] },
    ultra_magic_coffee:        { buffs: { magicLevelF: 3, magicLevelR: 0.22 },   desc: ['+3 / +22% 魔法', '+3 / +22% 魔法', '+3 / +22% Magic'] },
    channeling_coffee:         { buffs: { castSpeed: 0.12 },                     desc: ['+12% 施法速度', '+12% 施法速度', '+12% Cast Speed'] },
    critical_coffee:           { buffs: { criticalRate: 0.06, criticalDamage: 0.10 }, desc: ['+6%暴率 / +10%暴傷', '+6%暴率 / +10%暴伤', '+6% Crit / +10% Crit Dmg'] },
    attack_coffee:             { buffs: { attackLevelF: 1, attackLevelR: 0.08 }, desc: ['+1 / +8% 攻擊', '+1 / +8% 攻击', '+1 / +8% Attack'] },
    super_attack_coffee:       { buffs: { attackLevelF: 2, attackLevelR: 0.16 }, desc: ['+2 / +16% 攻擊', '+2 / +16% 攻击', '+2 / +16% Attack'] },
    ultra_attack_coffee:       { buffs: { attackLevelF: 3, attackLevelR: 0.22 }, desc: ['+3 / +22% 攻擊', '+3 / +22% 攻击', '+3 / +22% Attack'] },
    swiftness_coffee:          { buffs: { attackSpeed: 0.12 },                   desc: ['+12% 攻擊速度', '+12% 攻击速度', '+12% Attack Speed'] },
    ranged_coffee:             { buffs: { rangedLevelF: 1, rangedLevelR: 0.08 }, desc: ['+1 / +8% 遠程', '+1 / +8% 远程', '+1 / +8% Ranged'] },
    super_ranged_coffee:       { buffs: { rangedLevelF: 2, rangedLevelR: 0.16 }, desc: ['+2 / +16% 遠程', '+2 / +16% 远程', '+2 / +16% Ranged'] },
    ultra_ranged_coffee:       { buffs: { rangedLevelF: 3, rangedLevelR: 0.22 }, desc: ['+3 / +22% 遠程', '+3 / +22% 远程', '+3 / +22% Ranged'] },
    melee_coffee:              { buffs: { meleeLevelF: 1, meleeLevelR: 0.08 },   desc: ['+1 / +8% 近戰', '+1 / +8% 近战', '+1 / +8% Melee'] },
    super_melee_coffee:        { buffs: { meleeLevelF: 2, meleeLevelR: 0.16 },   desc: ['+2 / +16% 近戰', '+2 / +16% 近战', '+2 / +16% Melee'] },
    ultra_melee_coffee:        { buffs: { meleeLevelF: 3, meleeLevelR: 0.22 },   desc: ['+3 / +22% 近戰', '+3 / +22% 近战', '+3 / +22% Melee'] },
    defense_coffee:            { buffs: { defenseLevelF: 1, defenseLevelR: 0.08 },desc: ['+1 / +8% 防禦', '+1 / +8% 防御', '+1 / +8% Defense'] },
    super_defense_coffee:      { buffs: { defenseLevelF: 2, defenseLevelR: 0.16 },desc: ['+2 / +16% 防禦', '+2 / +16% 防御', '+2 / +16% Defense'] },
    ultra_defense_coffee:      { buffs: { defenseLevelF: 3, defenseLevelR: 0.22 },desc: ['+3 / +22% 防禦', '+3 / +22% 防御', '+3 / +22% Defense'] },
    intelligence_coffee:       { buffs: {} },
    super_intelligence_coffee: { buffs: {} },
    ultra_intelligence_coffee: { buffs: {} },
    wisdom_coffee:             { buffs: {} },
    lucky_coffee:              { buffs: {} }
  };

  function L(tw, zh, en) {
    const i = window.getLangIdx();
    return i === 2 ? en : (i === 1 ? zh : tw);
  }

  function getEqName(id) {
    return window.tItem(id, COMBAT_EQ_DB[id]?.n || id);
  }

  function getCoffeeLabel(id) {
    if (!id) return L('無咖啡', '无咖啡', '(No Coffee)');
    const base = window.tItem(id, id);
    const c = COMBAT_COFFEES[id];
    if (c && c.desc) return `${base} (${c.desc[window.getLangIdx()] || c.desc[0]})`;
    return base;
  }

  function getAbilityLabel(id) {
    const icon = ABILITY_ICON[id] || '';
    return icon + window.tAbility(id, DPS_ABILITIES[id]?.n || id);
  }

  const AFFIX_TO_STAT = {
    auto_dmg: 'autoAttackDamage', ability_dmg: 'abilityDamage', atk_speed: 'attackSpeed',
    cast_speed: 'castSpeed', ability_haste: 'abilityHaste', crit_rate: 'criticalRate',
    crit_dmg: 'criticalDamage', magic_acc: 'magicAccuracy', magic_dmg: 'magicDamage',
    ranged_acc: 'rangedAccuracy', ranged_dmg: 'rangedDamage',
    melee_acc: 'meleeAccuracy', melee_dmg: 'meleeDamage', def_dmg: 'defensiveDamage',
    phys_amp: 'physicalAmplify', armor_pen: 'armorPenetration',
    elem_amp: 'fireAmplify', elem_pen: 'firePenetration',
    sp_punish: 'smite', sp_overkill: 'overkill', sp_echo: 'echo', sp_shred: 'shatter', sp_stability: 'consistency'
  };

  const MWI_MOD_HRID_TO_AFFIX = {
    '/talisman_modifiers/auto_attack_damage': 'auto_dmg',
    '/talisman_modifiers/ability_damage': 'ability_dmg',
    '/talisman_modifiers/attack_speed': 'atk_speed',
    '/talisman_modifiers/cast_speed': 'cast_speed',
    '/talisman_modifiers/ability_haste': 'ability_haste',
    '/talisman_modifiers/critical_rate': 'crit_rate',
    '/talisman_modifiers/critical_damage': 'crit_dmg',
    '/talisman_modifiers/magic_accuracy': 'magic_acc',
    '/talisman_modifiers/magic_damage': 'magic_dmg',
    '/talisman_modifiers/ranged_accuracy': 'ranged_acc',
    '/talisman_modifiers/ranged_damage': 'ranged_dmg',
    '/talisman_modifiers/melee_accuracy': 'melee_acc',
    '/talisman_modifiers/melee_damage': 'melee_dmg',
    '/talisman_modifiers/defensive_damage': 'def_dmg',
    '/talisman_modifiers/physical_amplify': 'phys_amp',
    '/talisman_modifiers/armor_penetration': 'armor_pen',
    '/talisman_modifiers/elemental_amplify': 'elem_amp',
    '/talisman_modifiers/elemental_penetration': 'elem_pen',
    '/talisman_modifiers/smite': 'sp_punish',
    '/talisman_modifiers/overkill': 'sp_overkill',
    '/talisman_modifiers/echo': 'sp_echo',
    '/talisman_modifiers/shatter': 'sp_shred',
    '/talisman_modifiers/fortify': 'sp_fortify',
    '/talisman_modifiers/consistency': 'sp_stability'
  };

  function makeEmptyTalismans() {
    return [
      [{ id:'', g:1 },{ id:'', g:1 },{ id:'', g:1 },{ id:'', g:1 }],
      [{ id:'', g:1 },{ id:'', g:1 },{ id:'', g:1 },{ id:'', g:1 }],
      [{ id:'', g:1 },{ id:'', g:1 },{ id:'', g:1 },{ id:'', g:1 }]
    ];
  }

  function makeFire30BPreset() {
    return {
      levels: { magic: 105, attack: 95, ranged: 80, melee: 80, defense: 80 },
      house: { mystical_study: 6, dojo: 6, archery_range: 6, gym: 6, armory: 6 },
      eq: {
        main_hand: { id: 'blazing_trident', enh: 14 },
        off_hand:  { id: 'bishops_codex', enh: 10 },
        head:      { id: 'radiant_hat', enh: 10 },
        body:      { id: 'flaming_robe_top', enh: 10 },
        legs:      { id: 'flaming_robe_bottoms', enh: 10 },
        hands:     { id: 'chrono_gloves', enh: 10 },
        feet:      { id: 'sorcerer_boots', enh: 10 },
        back:      { id: 'enchanted_cloak', enh: 10 },
        neck:      { id: 'wizard_necklace', enh: 10 },
        earrings:  { id: 'earrings_of_critical_strike', enh: 10 },
        ring:      { id: 'ring_of_critical_strike', enh: 10 },
        trinket:   { id: '', enh: 0 },
        pouch:     { id: 'guzzling_pouch', enh: 10 },
        belt:      { id: '', enh: 0 }
      },
      drinks: ['super_magic_coffee', 'channeling_coffee', 'critical_coffee'],
      abilities: [
        { id: 'mystic_aura', lv: 50 },
        { id: 'elemental_affinity', lv: 55 },
        { id: 'firestorm', lv: 55 },
        { id: 'smoke_burst', lv: 55 },
        { id: 'fireball', lv: 55 }
      ],
      talismans: makeEmptyTalismans()
    };
  }

  const dpsState = {
    editSide: 'B',
    targets: 1,
    enemyHp: 10000,
    enemyRes: 0,
    enemyEvasion: 0,
    upgradeCostYi: 5,
    A: makeFire30BPreset(),
    B: makeFire30BPreset()
  };
  dpsState.B.eq.main_hand.enh = 16;

  function cloneCfg(c) { return JSON.parse(JSON.stringify(c)); }

  function getEqStat(itemId, enh, statKey) {
    const item = COMBAT_EQ_DB[itemId];
    if (!item) return 0;
    const base = item.s[statKey] || 0;
    if (!base && !(item.e && item.e[statKey])) return 0;
    const mult = EQ_ENH_MULT[Math.max(0, Math.min(20, Number(enh) || 0))] || 0;
    const eb = (item.e && item.e[statKey]) || 0;
    return base + mult * eb;
  }

  function detectWeaponArchetype(cfg) {
    const wepId = cfg.eq.main_hand?.id || '';
    const wep = COMBAT_EQ_DB[wepId];
    const styleRaw = wep?.s?.combatStyleHrids?.[0] || '/combat_styles/smash';
    const style = styleRaw.replace('/combat_styles/', '');
    const dt = (wep?.s?.damageType || '/damage_types/physical').replace('/damage_types/', '');
    const isTwoHand = wep?.t === 'two_hand';
    const isBulwark = wepId.includes('bulwark');
    const family = style === 'magic' ? 'mage' : (style === 'ranged' ? 'ranged' : 'melee');
    return { wepId, style, dt, isTwoHand, isBulwark, family };
  }

  function computeSteadyDps(cfg, targets = 1, enemyHp = 10000, enemyRes = 0, enemyEvasion = 0) {
    const arch = detectWeaponArchetype(cfg);
    const stats = {
      magicDamage: 0, rangedDamage: 0, stabDamage: 0, slashDamage: 0, smashDamage: 0, defensiveDamage: 0,
      magicAccuracy: 0, rangedAccuracy: 0, stabAccuracy: 0, slashAccuracy: 0, smashAccuracy: 0,
      fireAmplify: 0, waterAmplify: 0, natureAmplify: 0, physicalAmplify: 0,
      abilityDamage: 0, autoAttackDamage: 0, castSpeed: 0, abilityHaste: 0, attackSpeed: 0,
      criticalRate: 0, criticalDamage: 0, firePenetration: 0, waterPenetration: 0, naturePenetration: 0, armorPenetration: 0,
      blaze: 0, echo: 0, smite: 0, shatter: 0, consistency: 0, finisher: 0, mayhem: 0, pierce: 0, taskDamage: 0,
      drinkConcentration: 0, talismanSlots: 0, talismanPower: 0, attackInterval: 3.0
    };

    const wep = cfg.eq.main_hand;
    if (wep && wep.id && COMBAT_EQ_DB[wep.id]?.s?.attackInterval) {
      stats.attackInterval = COMBAT_EQ_DB[wep.id].s.attackInterval / 1e9;
    }
    for (const sKey of EQ_SLOTS) {
      if (sKey === 'off_hand' && arch.isTwoHand) continue;
      const slotObj = cfg.eq[sKey];
      if (!slotObj || !slotObj.id || !COMBAT_EQ_DB[slotObj.id]) continue;
      for (const k of Object.keys(stats)) {
        if (k === 'attackInterval') continue;
        stats[k] += getEqStat(slotObj.id, slotObj.enh, k);
      }
    }

    const maxSlots = Math.floor(stats.talismanSlots);
    const bestSpecial = {};
    for (let ti = 0; ti < Math.min(maxSlots, cfg.talismans.length); ti++) {
      const seen = new Set();
      for (const ln of cfg.talismans[ti]) {
        if (!ln.id || seen.has(ln.id)) continue;
        seen.add(ln.id);
        const a = window.AFFIX_MAP[ln.id];
        const stKey = AFFIX_TO_STAT[ln.id];
        if (!a || !stKey) continue;
        const g = Math.max(1, Math.min(6, Number(ln.g) || 1));
        let val = a.g1 * window.GRADE_MULT[g] * (1 + stats.talismanPower);
        if (a.unit === '%') val /= 100;
        if (a.special) {
          if (!bestSpecial[stKey] || val > bestSpecial[stKey]) bestSpecial[stKey] = val;
        } else if (ln.id === 'elem_amp') {
          stats.fireAmplify += val; stats.waterAmplify += val; stats.natureAmplify += val;
        } else if (ln.id === 'elem_pen') {
          stats.firePenetration += val; stats.waterPenetration += val; stats.naturePenetration += val;
        } else if (ln.id === 'melee_dmg') {
          stats.stabDamage += val; stats.slashDamage += val; stats.smashDamage += val;
        } else if (ln.id === 'melee_acc') {
          stats.stabAccuracy += val; stats.slashAccuracy += val; stats.smashAccuracy += val;
        } else if (stats[stKey] !== undefined) {
          stats[stKey] += val;
        }
      }
    }
    for (const [k, v] of Object.entries(bestSpecial)) stats[k] += v;

    const dcMult = 1 + stats.drinkConcentration;
    const magicLv   = Number(cfg.levels.magic) || 1;
    const attackLv  = Number(cfg.levels.attack) || 1;
    const rangedLv  = Number(cfg.levels.ranged) || 1;
    const meleeLv   = Number(cfg.levels.melee) || 1;
    const defenseLv = Number(cfg.levels.defense) || 1;

    const mystLv = Number(cfg.house.mystical_study) || 0;
    const dojoLv = Number(cfg.house.dojo) || 0;
    const archLv = Number(cfg.house.archery_range) || 0;
    const gymLv  = Number(cfg.house.gym) || 0;
    const armLv  = Number(cfg.house.armory) || 0;

    let mF = mystLv, mR = 0, aF = dojoLv, aR = 0, rF = archLv, rR = 0, meF = gymLv, meR = 0, dF = armLv, dR = 0;
    stats.castSpeed += dojoLv * 0.005;
    stats.attackSpeed += dojoLv * 0.005;

    const seenDrinks = new Set();
    for (const dId of (cfg.drinks || [])) {
      if (!dId || seenDrinks.has(dId) || !COMBAT_COFFEES[dId]) continue;
      seenDrinks.add(dId);
      const b = COMBAT_COFFEES[dId].buffs;
      if (b.magicLevelF)   mF += b.magicLevelF * dcMult;
      if (b.magicLevelR)   mR += b.magicLevelR * dcMult;
      if (b.attackLevelF)  aF += b.attackLevelF * dcMult;
      if (b.attackLevelR)  aR += b.attackLevelR * dcMult;
      if (b.rangedLevelF)  rF += b.rangedLevelF * dcMult;
      if (b.rangedLevelR)  rR += b.rangedLevelR * dcMult;
      if (b.meleeLevelF)   meF += b.meleeLevelF * dcMult;
      if (b.meleeLevelR)   meR += b.meleeLevelR * dcMult;
      if (b.defenseLevelF) dF += b.defenseLevelF * dcMult;
      if (b.defenseLevelR) dR += b.defenseLevelR * dcMult;
      if (b.castSpeed)      stats.castSpeed += b.castSpeed * dcMult;
      if (b.criticalRate)   stats.criticalRate += b.criticalRate * dcMult;
      if (b.criticalDamage) stats.criticalDamage += b.criticalDamage * dcMult;
      if (b.attackSpeed)    stats.attackSpeed += b.attackSpeed * dcMult;
    }

    const effLevels = {
      magic:   magicLv * (1 + mR) + mF,
      attack:  attackLv * (1 + aR) + aF,
      ranged:  rangedLv * (1 + rR) + rF,
      melee:   meleeLv * (1 + meR) + meF,
      defense: defenseLv * (1 + dR) + dF
    };
    stats.castSpeed += effLevels.attack / 2000;

    const activeAbilities = (cfg.abilities || []).filter(a => a && a.id && DPS_ABILITIES[a.id]);
    let buffTimeFrac = 0, damageRatioBoost = 0, accuracyRatioBoost = 0;

    for (const ab of activeAbilities) {
      const def = DPS_ABILITIES[ab.id];
      if (def.kind !== 'buff') continue;
      const lv = Math.max(1, Number(ab.lv) || 1);
      const cdEff = def.cd * 100 / (100 + Math.max(0, stats.abilityHaste));
      const castEff = def.cast / (1 + stats.castSpeed);
      const cycle = cdEff + castEff;
      if (cycle <= 0) continue;
      buffTimeFrac += castEff / cycle;

      for (const bf of (def.b || [])) {
        const uptime = Math.min(1, (bf.d || 0) / cycle);
        let skillMult = 1.0;
        if (def.sp && bf.ms && bf.mp > 0) skillMult = 1.0 + (effLevels[bf.ms] || 1) * bf.mp;
        const flatVal  = (bf.f + (lv - 1) * bf.fb) * skillMult * uptime;
        const ratioVal = (bf.r + (lv - 1) * bf.rb) * skillMult * uptime;

        if (bf.t === 'fire_amplify')          stats.fireAmplify += flatVal;
        else if (bf.t === 'water_amplify')    stats.waterAmplify += flatVal;
        else if (bf.t === 'nature_amplify')   stats.natureAmplify += flatVal;
        else if (bf.t === 'physical_amplify') stats.physicalAmplify += flatVal;
        else if (bf.t === 'cast_speed')       stats.castSpeed += flatVal;
        else if (bf.t === 'attack_speed')     stats.attackSpeed += ratioVal;
        else if (bf.t === 'critical_rate')    stats.criticalRate += flatVal;
        else if (bf.t === 'critical_damage')  stats.criticalDamage += flatVal;
        else if (bf.t === 'damage')           damageRatioBoost += ratioVal;
        else if (bf.t === 'accuracy' && ratioVal > 0) accuracyRatioBoost += ratioVal;
      }
    }

    const defMaxDmg = (10 + effLevels.defense) * (1 + stats.defensiveDamage) * (1 + damageRatioBoost);
    const styleMaxDmg = {
      magic:  (10 + effLevels.magic)  * (1 + stats.magicDamage)  * (1 + damageRatioBoost),
      ranged: (10 + effLevels.ranged) * (1 + stats.rangedDamage) * (1 + damageRatioBoost),
      stab:   (10 + effLevels.melee)  * (1 + stats.stabDamage)   * (1 + damageRatioBoost),
      slash:  (10 + effLevels.melee)  * (1 + stats.slashDamage)  * (1 + damageRatioBoost),
      smash:  (10 + effLevels.melee)  * (1 + stats.smashDamage)  * (1 + damageRatioBoost) + (arch.isBulwark ? defMaxDmg : 0)
    };
    const styleAccRating = {
      magic:  (10 + effLevels.attack) * (1 + stats.magicAccuracy)  * (1 + accuracyRatioBoost),
      ranged: (10 + effLevels.attack) * (1 + stats.rangedAccuracy) * (1 + accuracyRatioBoost),
      stab:   (10 + effLevels.attack) * (1 + stats.stabAccuracy)   * (1 + accuracyRatioBoost),
      slash:  (10 + effLevels.attack) * (1 + stats.slashAccuracy)  * (1 + accuracyRatioBoost),
      smash:  (10 + effLevels.attack) * (1 + stats.smashAccuracy)  * (1 + accuracyRatioBoost)
    };
    function calcHitChance(style, bonusAccRatio = 0) {
      if (enemyEvasion <= 0) return 1.0;
      const acc = Math.max(1, (styleAccRating[style] ?? styleAccRating[arch.style]) * (1 + bonusAccRatio));
      const a14 = Math.pow(acc, 1.4);
      const e14 = Math.pow(enemyEvasion, 1.4);
      return a14 / (a14 + e14);
    }
    const critDmg = Math.max(0, stats.criticalDamage);
    const smiteMult = 1 + stats.smite * Math.min(1, enemyHp / 10000);
    const finisherMult = 1 + 0.5 * stats.finisher;
    const abDmgMult = 1 + stats.abilityDamage;

    function getElemParams(dt) {
      if (dt === 'water')    return { amp: 1 + stats.waterAmplify,    pen: stats.waterPenetration };
      if (dt === 'nature')   return { amp: 1 + stats.natureAmplify,   pen: stats.naturePenetration };
      if (dt === 'physical') return { amp: 1 + stats.physicalAmplify, pen: stats.armorPenetration };
      return { amp: 1 + stats.fireAmplify, pen: stats.firePenetration };
    }

    function expectedHitDmg(flat, ratio, style, dt, isAbility, ignoreAbDmg = false, bonusAccRatio = 0) {
      const baseMax = styleMaxDmg[style] ?? styleMaxDmg[arch.style];
      const ep = getElemParams(dt);
      const hitChance = calcHitChance(style, bonusAccRatio);
      const styleCrit = Math.max(0, Math.min(1, stats.criticalRate + (style === 'ranged' ? 0.30 * hitChance : 0)));
      let minD = ep.amp * (1 + flat);
      let maxD = ep.amp * (ratio * baseMax + flat);
      if (!isAbility && stats.consistency > 0) minD = Math.max(minD, maxD * stats.consistency);
      const mitNoCrit = enemyRes > 0 ? (100 / (100 + enemyRes / (1 + ep.pen))) : 1;
      const mitCrit   = enemyRes > 0 ? (100 / (100 + enemyRes / (1 + ep.pen + stats.shatter))) : 1;
      const avgNoCrit = ((minD + maxD) / 2) * mitNoCrit;
      const avgCrit   = (maxD * (1 + critDmg)) * mitCrit;
      let dmg = (1 - styleCrit) * avgNoCrit + styleCrit * avgCrit;
      if (!isAbility) dmg *= (1 + stats.autoAttackDamage);
      else if (!ignoreAbDmg) dmg *= abDmgMult;
      dmg *= smiteMult * finisherMult * hitChance;
      return dmg;
    }

    const breakdown = [];
    let cdTimeFrac = buffTimeFrac, totalCastRate = 0, totalDps = 0;

    for (const ab of activeAbilities) {
      const def = DPS_ABILITIES[ab.id];
      if (def.kind !== 'damage' || def.cd <= 0) continue;
      const lv = Math.max(1, Number(ab.lv) || 1);
      const cdEff = def.cd * 100 / (100 + Math.max(0, stats.abilityHaste));
      const castEff = def.cast / (1 + stats.castSpeed);
      const cycle = cdEff + castEff;
      cdTimeFrac += castEff / cycle;

      const flat = def.fl + (lv - 1) * def.flb;
      const ratio = def.ra + (lv - 1) * def.rab;
      const bonusAcc = ab.id === 'steady_shot' ? 1.0 : 0;
      const hitPerTarget = expectedHitDmg(flat, ratio, def.style || arch.style, def.dt || arch.dt, true, false, bonusAcc);
      const hitsTgt = def.aoe ? targets : 1;
      const directWithEcho = hitPerTarget * (1 + 0.5 * stats.echo);
      const dotPart = hitPerTarget * (def.dot || 0);
      const dps = ((directWithEcho + dotPart) * hitsTgt) / cycle;
      totalDps += dps;
      totalCastRate += 1 / cycle;
      breakdown.push({ name: getAbilityLabel(ab.id), dps });
    }

    const fillerFrac = Math.max(0, 1 - cdTimeFrac);
    const fillerAb = activeAbilities.find(a => DPS_ABILITIES[a.id].kind === 'damage' && DPS_ABILITIES[a.id].cd === 0);
    if (fillerAb && fillerFrac > 0) {
      const def = DPS_ABILITIES[fillerAb.id];
      const lv = Math.max(1, Number(fillerAb.lv) || 1);
      const castEff = def.cast / (1 + stats.castSpeed);
      const flat = def.fl + (lv - 1) * def.flb;
      const ratio = def.ra + (lv - 1) * def.rab;
      const hit = expectedHitDmg(flat, ratio, def.style || 'magic', def.dt || 'fire', true, false) * (1 + 0.5 * stats.echo);
      const cps = fillerFrac / castEff;
      const dps = hit * cps;
      totalDps += dps;
      totalCastRate += cps;
      breakdown.push({ name: getAbilityLabel(fillerAb.id), dps });
    } else if (fillerFrac > 0) {
      const interval = Math.max(0.5, stats.attackInterval / (1 + effLevels.attack / 2000) / (1 + stats.attackSpeed));
      const hit = expectedHitDmg(0, 1, arch.style, arch.dt, false, false);
      const extraTargetMult = (targets >= 2 && (stats.pierce > 0 || stats.mayhem > 0))
        ? (1 + Math.min(1, stats.pierce + stats.mayhem)) : 1;
      const dps = (hit * extraTargetMult / interval) * fillerFrac;
      totalDps += dps;
      const famTxt = arch.family === 'ranged' ? window.tSkill('ranged') : (arch.family === 'melee' ? window.tSkill('melee') : window.tSkill('magic'));
      breakdown.push({ name: L(`普攻（${famTxt}）`, `普攻（${famTxt}）`, `Auto Attack (${famTxt})`), dps });
    }

    if (stats.blaze > 0 && totalCastRate > 0) {
      const blazeHit = expectedHitDmg(0, 0.3, 'magic', 'fire', true, true) * targets;
      const blazeDps = blazeHit * stats.blaze * totalCastRate;
      totalDps += blazeDps;
      breakdown.push({ name: L('🔥 熾焰特效 (Blaze)', '🔥 炽焰特效 (Blaze)', '🔥 Blaze Proc'), dps: blazeDps });
    }

    const mainAccRating = styleAccRating[arch.style] ?? styleAccRating.magic;
    const mainHitChance = calcHitChance(arch.style, 0);
    const displayCritRate = Math.max(0, Math.min(1, stats.criticalRate + (arch.style === 'ranged' ? 0.30 * mainHitChance : 0)));
    return {
      totalDps, breakdown, stats, arch, effLevels, styleMaxDmg, mainAccRating, mainHitChance, critRate: displayCritRate, critDmg, damageRatioBoost
    };
  }

  function calcAbilityLevelUpCost(abId, fromLv, toLv) {
    fromLv = Math.max(1, Math.min(200, Math.floor(Number(fromLv) || 1)));
    toLv   = Math.max(1, Math.min(200, Math.floor(Number(toLv) || 1)));
    if (!abId || toLv <= fromLv) return null;
    const xpNeeded = ABILITY_XP_TABLE[toLv] - ABILITY_XP_TABLE[fromLv];
    const xpPerBook = STARTER_50XP_BOOKS.has(abId) ? 50 : 500;
    const books = Math.ceil(xpNeeded / xpPerBook);
    const unitPrice = window.getEnhMarketPrice(abId, 0);
    return { xpNeeded, xpPerBook, books, unitPrice, cost: unitPrice > 0 ? books * unitPrice : 0 };
  }

  window.dpsSelectEditSide = function(side) {
    dpsState.editSide = side;
    document.getElementById('dpsEditBtnA').classList.toggle('active', side === 'A');
    document.getElementById('dpsEditBtnB').classList.toggle('active', side === 'B');
    renderDpsEditor();
  };

  window.dpsCopyAToB = function() {
    dpsState.B = cloneCfg(dpsState.A);
    dpsState.lastQuickGroup = null;
    dpsState.upgradeCostYi = 0;
    document.getElementById('dpsUpgradeCostYi').value = 0;
    document.getElementById('dpsQuickNote').textContent = L('✅ 已重置 B 組為 A 組目前配置。', '✅ 已重置 B 组为 A 组当前配置。', '✅ Reset Set B to match Set A.');
    window.renderDpsTab(window.computeCosts());
  };

  function renderDpsAbilityQuickBar() {
    const bar = document.getElementById('dpsAbilityQuickBar');
    if (!bar) return;
    const abList = dpsState.A.abilities || [];
    const btns = [];
    abList.forEach((ab, idx) => {
      if (!ab || !ab.id || !DPS_ABILITIES[ab.id]) return;
      const bAb = dpsState.B.abilities?.[idx];
      const aLv = Math.max(1, Number(ab.lv) || 1);
      const bLv = (bAb && bAb.id === ab.id) ? Math.max(1, Number(bAb.lv) || 1) : aLv;
      const diff = bLv - aLv;
      const shortName = window.tAbility(ab.id, DPS_ABILITIES[ab.id].n);
      const badge = diff > 0 ? ` <span style="color:var(--gold);font-weight:700;">(+${diff})</span>` : '';
      btns.push(`<button class="sm" onclick="dpsQuickTest('ab_plus1:${idx}')">📘 ${shortName}+1${badge}</button>`);
    });
    const lbl = L('單項技能+1（可連按疊加）：', '单项技能+1（可连按叠加）：', 'Ability +1 (stackable): ');
    if (btns.length === 0) {
      bar.innerHTML = `<span class="small-note">${lbl}${L('A 組目前未裝備技能', 'A 组当前未装备技能', 'No abilities in Set A')}</span>`;
    } else {
      bar.innerHTML = `<span class="small-note" style="align-self:center;margin-right:2px;">${lbl}</span>`
        + btns.join('')
        + `<button class="sm" onclick="dpsCopyAToB()" style="opacity:.85;">${window.t('dps.btnZero')}</button>`;
    }
  }

  window.dpsQuickTest = function(mode) {
    const isGearEnh = (mode === 'wep_plus1' || mode === 'armor_all_plus1' || mode === 'gemini_gloves_10' || mode.startsWith('slot_plus1:'));
    const isAbLv    = mode.startsWith('ab_plus1:');
    const groupKey  = isGearEnh ? 'gear_enh' : (isAbLv ? 'ability_lv' : mode);
    const b = ((isGearEnh || isAbLv) && dpsState.lastQuickGroup === groupKey)
      ? cloneCfg(dpsState.B)
      : cloneCfg(dpsState.A);
    dpsState.lastQuickGroup = groupKey;

    const costs = window.computeCosts();
    const cOrion5 = dpsState.A.eq.belt.id ? 0 : window.getLiveOrion5Price();
    let note = '', estB = 5;

    function roundBillions(gold) {
      if (gold <= 0) return 0;
      const bVal = gold / 1e9;
      if (bVal < 1)  return Math.round(bVal * 10000) / 10000;
      if (bVal < 10) return Math.round(bVal * 1000) / 1000;
      return Math.round(bVal * 100) / 100;
    }

    if (isAbLv) {
      const idx = Number(mode.split(':')[1]);
      if (b.abilities?.[idx]?.id) b.abilities[idx].lv = Math.min(200, (Number(b.abilities[idx].lv) || 1) + 1);
      let totalCost = 0;
      const details = [], missing = [];
      (dpsState.A.abilities || []).forEach((aAb, i) => {
        const bAb = b.abilities?.[i];
        if (!aAb || !aAb.id || !bAb || bAb.id !== aAb.id) return;
        const fromLv = Math.max(1, Number(aAb.lv) || 1);
        const toLv   = Math.max(1, Number(bAb.lv) || 1);
        if (toLv <= fromLv) return;
        const abName = window.tAbility(aAb.id);
        const info = calcAbilityLevelUpCost(aAb.id, fromLv, toLv);
        if (info && info.cost > 0) {
          totalCost += info.cost;
          details.push(`📘 ${abName} Lv.${fromLv}→${toLv} (+${toLv-fromLv}): <strong>${window.fmtGold(info.cost)}</strong> <span style="opacity:.8">(${info.books.toLocaleString()} × ${window.fmtGold(info.unitPrice)})</span>`);
        } else if (info) {
          missing.push(`📘 ${abName} Lv.${fromLv}→${toLv} (${info.books.toLocaleString()} ${L('本，無市價','本，无市价','books, no price')})`);
        }
      });
      estB = roundBillions(totalCost);
      note = details.length || missing.length
        ? `📘 ${L('B 組技能書升級合計', 'B 组技能书升级合计', 'Set B Ability Books Total')}: <strong>${window.fmtGold(totalCost)}</strong><br/>` + [...details, ...missing].map(d => `• ${d}`).join('<br/>')
        : L('⚠️ 對應技能已達 Lv.200 或未裝備。', '⚠️ 对应技能已达 Lv.200 或未装备。', '⚠️ Ability at Lv.200 or empty.');
    } else if (isGearEnh) {
      const ALL_ENH_SLOTS = ['main_hand','head','body','legs','hands','feet','off_hand','pouch'];
      const ARMOR_ONLY = ['head','body','legs','hands','feet','off_hand','pouch'];
      if (mode === 'gemini_gloves_10') {
        b.eq.hands = { id: 'gemini_gloves', enh: 10 };
      } else {
        const incSlots = mode === 'armor_all_plus1' ? ARMOR_ONLY : [mode === 'wep_plus1' ? 'main_hand' : mode.split(':')[1]];
        for (const sk of incSlots) {
          if (b.eq[sk]?.id) b.eq[sk].enh = Math.min(20, (b.eq[sk].enh || 0) + 1);
        }
      }
      let totalCost = 0;
      const details = [], missing = [];
      for (const slotKey of ALL_ENH_SLOTS) {
        const aSlot = dpsState.A.eq[slotKey];
        const bSlot = b.eq[slotKey];
        if (!bSlot || !bSlot.id) continue;
        const sameItem = Boolean(aSlot && aSlot.id === bSlot.id);
        const fromE = sameItem ? (aSlot.enh || 0) : 0;
        const toE = bSlot.enh || 0;
        if (sameItem && toE <= fromE) continue;
        const slotLbl = window.tSlot(slotKey);
        const itemName = getEqName(bSlot.id);
        if (sameItem) {
          const upg = window.calcGearUpgradeCost(bSlot.id, fromE, toE);
          if (upg && isFinite(upg.cost) && upg.cost > 0) {
            totalCost += upg.cost;
            details.push(`${slotLbl} ${itemName} +${fromE}→+${toE}: <strong>${window.fmtGold(upg.cost)}</strong> <span style="opacity:.8">(${upg.label})</span>`);
          } else {
            missing.push(`${slotLbl} ${itemName} +${fromE}→+${toE} (${L('市場無價','市场无价','no market price')})`);
          }
        } else {
          const obtain = window.calcGearObtainCost(bSlot.id, toE);
          const oldId = aSlot?.id || '';
          const oldEnh = aSlot?.enh || 0;
          const oldBaseId = oldId.endsWith('_refined') ? oldId.replace(/_refined$/, '') : oldId;
          const oldRaw = oldBaseId ? window.getEnhMarketPrice(oldBaseId, oldEnh) : 0;
          const oldNet = oldRaw * 0.96;
          if (obtain && isFinite(obtain.cost) && obtain.cost > 0) {
            const net = Math.max(0, obtain.cost - oldNet);
            totalCost += net;
            details.push(`${slotLbl} → ${itemName} +${toE}: <strong>${window.fmtGold(net)}</strong> <span style="opacity:.8">(${obtain.label} ${window.fmtGold(obtain.cost)}${oldRaw > 0 ? ` − ${getEqName(oldId)}+${oldEnh}` : ''})</span>`);
          } else {
            missing.push(`${slotLbl} → ${itemName} +${toE} (${L('無價','无价','no price')})`);
          }
        }
      }
      estB = roundBillions(totalCost);
      note = details.length || missing.length
        ? `⚔️🛡️ ${L('B 組累計強化／換裝合計', 'B 组累计强化／换装合计', 'Set B Gear Upgrade Total')}: <strong>${window.fmtGold(totalCost)}</strong><br/>` + [...details, ...missing].map(d => `• ${d}`).join('<br/>')
        : L('⚠️ 對應部位未裝備或已達 +20。', '⚠️ 对应部位未装备或已达 +20。', '⚠️ Slot empty or already +20.');
    } else if (mode === 'g6_echo' || mode === 'g6_smite') {
      if (!b.eq.belt.id) b.eq.belt = { id: 'orions_belt', enh: 5 };
      const spId = mode === 'g6_echo' ? 'sp_echo' : 'sp_punish';
      b.talismans[0] = [{ id: spId, g: 6 },{ id:'', g:1 },{ id:'', g:1 },{ id:'', g:1 }];
      const c4 = 6*costs.basic_talisman_core.eff + costs.advanced_talisman_core.eff + costs.expert_talisman_core.eff;
      const fish = 26.05 * costs.reshaping_orb.eff;
      const routeB = 2*costs.binding_orb.eff + 21.34*costs.reforging_orb.eff + 4.0*costs.exchange_orb.eff;
      estB = Math.round((cOrion5 + c4 + fish + routeB) / 1e9 * 100) / 100;
      note = `🌟 Set B: ${window.tItem('orions_belt')} +5 + G6 ${window.tAffix(spId)}`;
    } else if (mode === 'g1_echo' || mode === 'g1_smite') {
      if (!b.eq.belt.id) b.eq.belt = { id: 'orions_belt', enh: 5 };
      const spId = mode === 'g1_echo' ? 'sp_echo' : 'sp_punish';
      b.talismans[0] = [{ id: spId, g: 1 },{ id:'', g:1 },{ id:'', g:1 },{ id:'', g:1 }];
      const c4 = 6*costs.basic_talisman_core.eff + costs.advanced_talisman_core.eff + costs.expert_talisman_core.eff;
      estB = Math.round((cOrion5 + c4 + 26.05 * costs.reshaping_orb.eff) / 1e9 * 100) / 100;
      note = `✨ Set B: ${window.tItem('orions_belt')} +5 + G1 ${window.tAffix(spId)}`;
    } else if (mode === 'mid_1' || mode === 'mid_3') {
      if (!b.eq.belt.id) b.eq.belt = { id: 'orions_belt', enh: 5 };
      const fam = detectWeaponArchetype(dpsState.A).family;
      const sets = fam === 'ranged'
        ? [
            [{ id:'ranged_dmg', g:4 },{ id:'crit_dmg', g:3 },{ id:'atk_speed', g:2 },{ id:'', g:1 }],
            [{ id:'atk_speed', g:4 },{ id:'auto_dmg', g:3 },{ id:'phys_amp', g:2 },{ id:'', g:1 }],
            [{ id:'crit_dmg', g:4 },{ id:'ranged_dmg', g:3 },{ id:'crit_rate', g:2 },{ id:'', g:1 }]
          ]
        : (fam === 'melee'
          ? [
              [{ id:'melee_dmg', g:4 },{ id:'atk_speed', g:3 },{ id:'auto_dmg', g:2 },{ id:'', g:1 }],
              [{ id:'atk_speed', g:4 },{ id:'phys_amp', g:3 },{ id:'crit_rate', g:2 },{ id:'', g:1 }],
              [{ id:'auto_dmg', g:4 },{ id:'crit_dmg', g:3 },{ id:'melee_dmg', g:2 },{ id:'', g:1 }]
            ]
          : [
              [{ id:'elem_amp', g:4 },{ id:'crit_dmg', g:3 },{ id:'magic_dmg', g:2 },{ id:'', g:1 }],
              [{ id:'cast_speed', g:4 },{ id:'ability_haste', g:3 },{ id:'crit_rate', g:2 },{ id:'', g:1 }],
              [{ id:'magic_dmg', g:4 },{ id:'ability_dmg', g:3 },{ id:'elem_amp', g:2 },{ id:'', g:1 }]
            ]);
      b.talismans[0] = cloneCfg(sets[0]);
      if (mode === 'mid_3') { b.talismans[1] = cloneCfg(sets[1]); b.talismans[2] = cloneCfg(sets[2]); }
      const perStone = 6*costs.basic_talisman_core.eff + costs.advanced_talisman_core.eff + costs.expert_talisman_core.eff + 9.56*costs.reshaping_orb.eff + 5.40*costs.focus_orb.eff;
      const cnt = mode === 'mid_3' ? 3 : 1;
      estB = Math.round((cOrion5 + cnt * perStone) / 1e9 * 100) / 100;
      note = `💎 Set B: ${window.tItem('orions_belt')} +5 + ${cnt}× ${L('寫實中階石','写实中阶石','Realistic Mid Talisman')}`;
    } else if (mode === 'from_tab1') {
      if (!b.eq.belt.id) b.eq.belt = { id: 'orions_belt', enh: 5 };
      b.talismans[0] = window.state.current.slice(0, window.state.stars).map(l => ({ id: l.id, g: l.grade }));
      while (b.talismans[0].length < 4) b.talismans[0].push({ id:'', g:1 });
      note = L('📥 已把第 1 頁「目前符石」裝進 B 組 1 號槽！', '📥 已把第 1 页「当前符石」装进 B 组 1 号槽！', '📥 Loaded Tab 1 talisman into Set B Slot 1!');
    }

    dpsState.B = b;
    dpsState.upgradeCostYi = estB;
    document.getElementById('dpsUpgradeCostYi').value = estB;
    document.getElementById('dpsQuickNote').innerHTML = note;
    window.renderDpsTab(costs);
  };

  window.dpsImportFromJson = function() {
    const raw = document.getElementById('dpsImportJson').value.trim();
    const msgEl = document.getElementById('dpsImportMsg');
    if (!raw) { msgEl.textContent = L('⚠️ 請先貼上 JSON 內容。', '⚠️ 请先粘贴 JSON 内容。', '⚠️ Please paste JSON first.'); return; }
    try {
      const data = JSON.parse(raw);
      const p = data.player || data;
      const cfg = makeFire30BPreset();
      for (const sKey of EQ_SLOTS) cfg.eq[sKey] = { id: '', enh: 0 };
      cfg.drinks = ['', '', ''];
      cfg.abilities = [0,1,2,3,4].map(() => ({ id: '', lv: 1 }));
      cfg.talismans = makeEmptyTalismans();

      if (p.magicLevel) cfg.levels.magic = Number(p.magicLevel);
      if (p.attackLevel) cfg.levels.attack = Number(p.attackLevel);
      if (p.rangedLevel) cfg.levels.ranged = Number(p.rangedLevel);
      if (p.meleeLevel) cfg.levels.melee = Number(p.meleeLevel);
      if (p.defenseLevel) cfg.levels.defense = Number(p.defenseLevel);

      if (Array.isArray(p.equipment)) {
        for (const it of p.equipment) {
          if (!it || !it.itemHrid) continue;
          const id = it.itemHrid.replace('/items/', '');
          let loc = (it.itemLocationHrid || '').replace('/item_locations/', '');
          if (loc === 'two_hand') loc = 'main_hand';
          if (cfg.eq[loc] !== undefined && COMBAT_EQ_DB[id]) {
            cfg.eq[loc] = { id, enh: Number(it.enhancementLevel) || 0 };
          }
        }
      }
      const cDrinks = data.drinks?.['/action_types/combat'] || [];
      cDrinks.forEach((d, idx) => {
        if (idx < 3 && d?.itemHrid) {
          const id = d.itemHrid.replace('/items/', '');
          if (COMBAT_COFFEES[id]) cfg.drinks[idx] = id;
        }
      });
      if (Array.isArray(data.abilities)) {
        data.abilities.forEach((a, idx) => {
          if (idx < 5 && a?.abilityHrid) {
            const id = a.abilityHrid.replace('/abilities/', '');
            if (DPS_ABILITIES[id]) cfg.abilities[idx] = { id, lv: Number(a.level) || 1 };
          }
        });
      }
      if (data.houseRooms) {
        cfg.house.mystical_study = Number(data.houseRooms['/house_rooms/mystical_study']) || 0;
        cfg.house.dojo = Number(data.houseRooms['/house_rooms/dojo']) || 0;
        cfg.house.archery_range = Number(data.houseRooms['/house_rooms/archery_range']) || 0;
        cfg.house.gym = Number(data.houseRooms['/house_rooms/gym']) || 0;
        cfg.house.armory = Number(data.houseRooms['/house_rooms/armory']) || 0;
      }
      if (Array.isArray(data.slottedTalismans)) {
        data.slottedTalismans.forEach((t, ti) => {
          const idx = (t.slotIndex ? t.slotIndex - 1 : ti);
          if (idx >= 0 && idx < 3 && Array.isArray(t.modifiers)) {
            t.modifiers.slice(0, 4).forEach((m, mi) => {
              const aid = MWI_MOD_HRID_TO_AFFIX[m.hrid] || '';
              cfg.talismans[idx][mi] = { id: aid, g: Number(m.grade) || 1 };
            });
          }
        });
      }

      dpsState.A = cloneCfg(cfg);
      dpsState.B = cloneCfg(cfg);
      dpsState.lastQuickGroup = null;
      dpsState.upgradeCostYi = 0;
      document.getElementById('dpsUpgradeCostYi').value = 0;
      msgEl.style.color = 'var(--green)';
      const wepName = cfg.eq.main_hand.id ? getEqName(cfg.eq.main_hand.id) : L('無', '无', 'None');
      msgEl.textContent = L(
        `✅ 匯入成功！（${window.tSkill('magic')} Lv.${cfg.levels.magic}，${wepName} +${cfg.eq.main_hand.enh}）`,
        `✅ 导入成功！（${window.tSkill('magic')} Lv.${cfg.levels.magic}，${wepName} +${cfg.eq.main_hand.enh}）`,
        `✅ Imported! (${window.tSkill('magic')} Lv.${cfg.levels.magic}, ${wepName} +${cfg.eq.main_hand.enh})`
      );
      window.renderDpsTab(window.computeCosts());
    } catch (e) {
      msgEl.style.color = 'var(--red)';
      msgEl.textContent = '❌ JSON Error: ' + e.message;
    }
  };

  function renderDpsEditor() {
    const side = dpsState.editSide;
    const cfg = dpsState[side];
    const mount = document.getElementById('dpsEditorMount');
    if (!mount) return;

    const isTwoHand = COMBAT_EQ_DB[cfg.eq.main_hand?.id]?.t === 'two_hand';
    const locSort = window.getLang() === 'en' ? 'en' : (window.getLang() === 'zh' ? 'zh-Hans' : 'zh-Hant');

    const slotHtml = EQ_SLOTS.map(sKey => {
      const items = Object.entries(COMBAT_EQ_DB)
        .filter(([id, it]) => it.t === sKey || (sKey === 'main_hand' && it.t === 'two_hand'))
        .sort((a, b) => getEqName(a[0]).localeCompare(getEqName(b[0]), locSort));
      const cur = cfg.eq[sKey] || { id: '', enh: 0 };
      const offBlocked = (sKey === 'off_hand' && isTwoHand);
      const twoHTag = L(' [雙手]', ' [双手]', ' [2H]');
      const opts = `<option value="">${offBlocked ? L('（雙手武器占用）','（双手武器占用）','(Occupied by 2H)') : L('（無）','（无）','(None)')}</option>`
        + items.map(([id, it]) => `<option value="${id}"${cur.id===id?' selected':''}>${getEqName(id)}${it.t==='two_hand'?twoHTag:''}</option>`).join('');
      const enhOpts = Array.from({ length: 21 }, (_, e) => `<option value="${e}"${cur.enh===e?' selected':''}>+${e}</option>`).join('');
      return `
        <div class="equip-grid" style="${offBlocked ? 'opacity:0.45;' : ''}">
          <label>${window.tSlot(sKey)}</label>
          <select data-dps-eq="${sKey}" data-field="id" ${offBlocked ? 'disabled' : ''}>${opts}</select>
          <select data-dps-eq="${sKey}" data-field="enh" ${offBlocked ? 'disabled' : ''}>${enhOpts}</select>
        </div>`;
    }).join('');

    const drinkHtml = [0,1,2].map(i => `
      <select data-dps-drink="${i}" style="width:100%;margin-bottom:6px;">
        ${Object.keys(COMBAT_COFFEES).map(id => `<option value="${id}"${cfg.drinks[i]===id?' selected':''}>${getCoffeeLabel(id)}</option>`).join('')}
      </select>`).join('');

    function buildAbSelectOpts(selectedId, isSpecialSlot) {
      const gSp   = L('🌟 特殊技能 (槽 1 專用)', '🌟 特殊技能 (槽 1 专用)', '🌟 Special Abilities (Slot 1)');
      const gFire = L('🔥 火系法術', '🔥 火系法术', '🔥 Fire Spells');
      const gWN   = L('💧 水 / 🌿 自然法術', '💧 水 / 🌿 自然法术', '💧 Water / 🌿 Nature Spells');
      const gBuff = L('✨ 增益 / 治療 / 防禦', '✨ 增益 / 治疗 / 防御', '✨ Buffs / Heals / Defense');
      const gPhys = L('⚔️ 其他物理技能', '⚔️ 其他物理技能', '⚔️ Physical Abilities');
      const groups = { [gSp]: [], [gFire]: [], [gWN]: [], [gBuff]: [], [gPhys]: [] };
      for (const [id, a] of Object.entries(DPS_ABILITIES)) {
        if (a.sp) groups[gSp].push(id);
        else if (a.dt === 'fire' && a.style === 'magic') groups[gFire].push(id);
        else if ((a.dt === 'water' || a.dt === 'nature') && a.style === 'magic') groups[gWN].push(id);
        else if (a.kind === 'buff' || a.kind === 'heal') groups[gBuff].push(id);
        else groups[gPhys].push(id);
      }
      const order = isSpecialSlot ? [gSp, gFire, gWN, gBuff, gPhys] : [gFire, gWN, gBuff, gSp, gPhys];
      let h = `<option value="">${L('（空）','（空）','(Empty)')}</option>`;
      for (const g of order) {
        if (!groups[g].length) continue;
        h += `<optgroup label="${g}">`;
        for (const id of groups[g]) h += `<option value="${id}"${selectedId===id?' selected':''}>${getAbilityLabel(id)}</option>`;
        h += '</optgroup>';
      }
      return h;
    }

    const abHtml = [0,1,2,3,4].map(i => `
      <div style="display:grid;grid-template-columns:54px 1fr 68px;gap:6px;align-items:center;margin-bottom:6px;">
        <span class="small-note">${i===0 ? L('特殊','特殊','Spec') : L('技能'+i,'技能'+i,'Ab #'+i)}</span>
        <select data-dps-ab="${i}" data-field="id">${buildAbSelectOpts(cfg.abilities[i].id, i === 0)}</select>
        <input type="number" min="1" max="200" data-dps-ab="${i}" data-field="lv" value="${cfg.abilities[i].lv}" />
      </div>`).join('');

    const talAffixOpts = sel => `<option value="">${L('（空）','（空）','(Empty)')}</option>` + window.AFFIXES
      .filter(a => AFFIX_TO_STAT[a.id])
      .map(a => `<option value="${a.id}"${sel===a.id?' selected':''}>${window.tAffix(a.id)}</option>`).join('');

    const talHtml = [0,1,2].map(ti => `
      <div class="tal-slot-box">
        <div class="small-note" style="font-weight:700;color:var(--accent);">${L(`符石槽位 #${ti+1}`,`符石槽位 #${ti+1}`,`Talisman Slot #${ti+1}`)}</div>
        ${[0,1,2,3].map(li => {
          const ln = cfg.talismans[ti][li];
          return `<div class="tal-mini-row">
            <select data-dps-tal="${ti},${li}" data-field="id">${talAffixOpts(ln.id)}</select>
            <select data-dps-tal="${ti},${li}" data-field="g">${[1,2,3,4,5,6].map(g=>`<option value="${g}"${ln.g===g?' selected':''}>G${g}</option>`).join('')}</select>
          </div>`;
        }).join('')}
      </div>`).join('');

    mount.innerHTML = `
      <div class="dps-compare-grid">
        <div>
          <h3>🛡️ ${L(`裝備與強化等級（${side} 組）`,`装备与强化等级（${side} 组）`,`Equipment & Enhancements (Set ${side})`)}</h3>
          ${slotHtml}
        </div>
        <div>
          <h3>🧙 ${L(`戰鬥等級、房屋、咖啡與技能（${side} 組）`,`战斗等级、房屋、咖啡与技能（${side} 组）`,`Levels, House Rooms, Drinks & Abilities (Set ${side})`)}</h3>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:8px;">
            <div><div class="small-note">${window.tSkill('magic')}</div><input type="number" data-dps-lv="magic" value="${cfg.levels.magic}" style="width:100%;" /></div>
            <div><div class="small-note">${window.tSkill('attack')}</div><input type="number" data-dps-lv="attack" value="${cfg.levels.attack}" style="width:100%;" /></div>
            <div><div class="small-note">${window.tSkill('ranged')}</div><input type="number" data-dps-lv="ranged" value="${cfg.levels.ranged}" style="width:100%;" /></div>
            <div><div class="small-note">${window.tSkill('melee')}</div><input type="number" data-dps-lv="melee" value="${cfg.levels.melee ?? 80}" style="width:100%;" /></div>
            <div><div class="small-note">${window.tSkill('defense')}</div><input type="number" data-dps-lv="defense" value="${cfg.levels.defense ?? 80}" style="width:100%;" /></div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px;">
            <div><div class="small-note">${window.tHouse('mystical_study')}</div><input type="number" min="0" max="20" data-dps-house="mystical_study" value="${cfg.house.mystical_study ?? 0}" style="width:100%;" /></div>
            <div><div class="small-note">${window.tHouse('dojo')}</div><input type="number" min="0" max="20" data-dps-house="dojo" value="${cfg.house.dojo ?? 0}" style="width:100%;" /></div>
            <div><div class="small-note">${window.tHouse('archery_range')}</div><input type="number" min="0" max="20" data-dps-house="archery_range" value="${cfg.house.archery_range ?? 0}" style="width:100%;" /></div>
            <div><div class="small-note">${window.tHouse('gym')}</div><input type="number" min="0" max="20" data-dps-house="gym" value="${cfg.house.gym ?? 0}" style="width:100%;" /></div>
            <div><div class="small-note">${window.tHouse('armory')}</div><input type="number" min="0" max="20" data-dps-house="armory" value="${cfg.house.armory ?? 0}" style="width:100%;" /></div>
          </div>
          <div class="small-note" style="margin-bottom:4px;font-weight:600;">☕ ${L('戰鬥咖啡（受暴飲之囊濃度放大）','战斗咖啡（受暴饮之囊浓度放大）','Combat Coffees (scaled by Drink Concentration)')}</div>
          ${drinkHtml}
          <div class="small-note" style="margin:8px 0 4px;font-weight:600;">🔥 ${L('裝備技能與等級','装备技能与等级','Equipped Abilities & Levels')}</div>
          ${abHtml}
        </div>
      </div>
      <h3>🪨 ${L(`腰帶符石配置（${side} 組 — 需裝備腰帶才會生效！）`,`腰带符石配置（${side} 组 — 需装备腰带才会生效！）`,`Slotted Talismans (Set ${side} — requires a Belt!)`)}</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;">${talHtml}</div>`;

    mount.querySelectorAll('[data-dps-eq]').forEach(el => {
      el.addEventListener('change', e => {
        const k = e.target.dataset.dpsEq, f = e.target.dataset.field;
        cfg.eq[k][f] = f === 'enh' ? Number(e.target.value) : e.target.value;
        if (k === 'main_hand' && f === 'id') renderDpsEditor();
        renderDpsOutputs(window.computeCosts());
      });
    });
    mount.querySelectorAll('[data-dps-lv]').forEach(el => {
      el.addEventListener('input', e => { cfg.levels[e.target.dataset.dpsLv] = Number(e.target.value) || 1; renderDpsOutputs(window.computeCosts()); });
    });
    mount.querySelectorAll('[data-dps-house]').forEach(el => {
      el.addEventListener('input', e => { cfg.house[e.target.dataset.dpsHouse] = Number(e.target.value) || 0; renderDpsOutputs(window.computeCosts()); });
    });
    mount.querySelectorAll('[data-dps-drink]').forEach(el => {
      el.addEventListener('change', e => { cfg.drinks[Number(e.target.dataset.dpsDrink)] = e.target.value; renderDpsOutputs(window.computeCosts()); });
    });
    mount.querySelectorAll('[data-dps-ab]').forEach(el => {
      el.addEventListener('change', e => {
        const idx = Number(e.target.dataset.dpsAb), f = e.target.dataset.field;
        cfg.abilities[idx][f] = f === 'lv' ? (Number(e.target.value) || 1) : e.target.value;
        renderDpsAbilityQuickBar();
        renderDpsOutputs(window.computeCosts());
      });
    });
    mount.querySelectorAll('[data-dps-tal]').forEach(el => {
      el.addEventListener('change', e => {
        const [ti, li] = e.target.dataset.dpsTal.split(',').map(Number), f = e.target.dataset.field;
        cfg.talismans[ti][li][f] = f === 'g' ? Number(e.target.value) : e.target.value;
        renderDpsOutputs(window.computeCosts());
      });
    });
  }

  function renderDpsOutputs(costs) {
    const t = dpsState.targets, hp = dpsState.enemyHp, res = dpsState.enemyRes, eva = dpsState.enemyEvasion || 0;
    const resA = computeSteadyDps(dpsState.A, t, hp, res, eva);
    const resB = computeSteadyDps(dpsState.B, t, hp, res, eva);

    const diff = resB.totalDps - resA.totalDps;
    const pct = resA.totalDps > 0 ? (diff / resA.totalDps) * 100 : 0;
    document.getElementById('dpsValA').textContent = resA.totalDps.toFixed(1);
    document.getElementById('dpsValB').textContent = resB.totalDps.toFixed(1);
    const diffEl = document.getElementById('dpsValDiff');
    diffEl.textContent = `${diff >= 0 ? '+' : ''}${diff.toFixed(1)} (${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%)`;
    diffEl.style.color = diff > 0.05 ? 'var(--green)' : (diff < -0.05 ? 'var(--red)' : 'var(--muted)');

    const costB = Number(dpsState.upgradeCostYi) || 0;
    document.getElementById('dpsValRoi').textContent = costB > 0 ? `${pct >= 0 ? '+' : ''}${(pct / costB).toFixed(2)}% / 1B` : '—';

    const skillNames = new Set([...resA.breakdown.map(x=>x.name), ...resB.breakdown.map(x=>x.name)]);
    const mapA = Object.fromEntries(resA.breakdown.map(x=>[x.name, x.dps]));
    const mapB = Object.fromEntries(resB.breakdown.map(x=>[x.name, x.dps]));
    document.getElementById('dpsSkillBody').innerHTML = Array.from(skillNames).map(n => {
      const a = mapA[n] || 0, b = mapB[n] || 0;
      const dp = a > 0 ? ((b - a) / a * 100) : (b > 0 ? 100 : 0);
      return `<tr>
        <td>${n}</td>
        <td class="num">${a.toFixed(1)}</td>
        <td class="num">${b.toFixed(1)}</td>
        <td class="num" style="color:${b>a?'var(--green)':(b<a?'var(--red)':'var(--muted)')};font-weight:600;">${b>=a?'+':''}${(b-a).toFixed(1)} (${dp>=0?'+':''}${dp.toFixed(1)}%)</td>
      </tr>`;
    }).join('');

    const fam = resA.arch.family;
    const mainStyle = resA.arch.style;
    const dmgKey = mainStyle === 'magic' ? 'magicDamage' : (mainStyle === 'ranged' ? 'rangedDamage' : (mainStyle + 'Damage'));
    const dmgLabel = fam === 'mage' ? window.tAffix('magic_dmg') : (fam === 'ranged' ? window.tAffix('ranged_dmg') : window.tAffix('melee_dmg'));
    const ampKey = fam === 'mage' ? 'fireAmplify' : 'physicalAmplify';
    const ampLabel = fam === 'mage' ? window.tAffix('elem_amp') : window.tAffix('phys_amp');
    const lvKey = fam === 'mage' ? 'magic' : (fam === 'ranged' ? 'ranged' : 'melee');
    const lvLabel = L(`有效 ${window.tSkill(lvKey)} 等級`, `有效 ${window.tSkill(lvKey)} 等级`, `Eff. ${window.tSkill(lvKey)} Lv`);
    const penKey = fam === 'mage' ? 'firePenetration' : 'armorPenetration';

    const statRows = [
      [lvLabel, resA.effLevels[lvKey].toFixed(1), resB.effLevels[lvKey].toFixed(1), (resB.effLevels[lvKey]-resA.effLevels[lvKey]).toFixed(1)],
      [L('精準評分 / 命中率','精准评分 / 命中率','Accuracy / Hit Chance'), `${resA.mainAccRating.toFixed(0)} (${(resA.mainHitChance*100).toFixed(2)}%)`, `${resB.mainAccRating.toFixed(0)} (${(resB.mainHitChance*100).toFixed(2)}%)`, `${(resB.mainHitChance-resA.mainHitChance)>=0?'+':''}${((resB.mainHitChance-resA.mainHitChance)*100).toFixed(2)}%`],
      [dmgLabel, (resA.stats[dmgKey]*100).toFixed(1)+'%', (resB.stats[dmgKey]*100).toFixed(1)+'%', ((resB.stats[dmgKey]-resA.stats[dmgKey])*100).toFixed(1)+'%'],
      [ampLabel, (resA.stats[ampKey]*100).toFixed(1)+'%', (resB.stats[ampKey]*100).toFixed(1)+'%', ((resB.stats[ampKey]-resA.stats[ampKey])*100).toFixed(1)+'%'],
      [`${window.tAffix('ability_dmg')} / ${window.tAffix('auto_dmg')}`, `${(resA.stats.abilityDamage*100).toFixed(1)}% / ${(resA.stats.autoAttackDamage*100).toFixed(1)}%`, `${(resB.stats.abilityDamage*100).toFixed(1)}% / ${(resB.stats.autoAttackDamage*100).toFixed(1)}%`, '—'],
      [`${window.tAffix('cast_speed')} / ${window.tAffix('atk_speed')}`, `${(resA.stats.castSpeed*100).toFixed(1)}% / ${(resA.stats.attackSpeed*100).toFixed(1)}%`, `${(resB.stats.castSpeed*100).toFixed(1)}% / ${(resB.stats.attackSpeed*100).toFixed(1)}%`, '—'],
      [window.tAffix('ability_haste'), resA.stats.abilityHaste.toFixed(1), resB.stats.abilityHaste.toFixed(1), (resB.stats.abilityHaste-resA.stats.abilityHaste).toFixed(1)],
      [window.tAffix('crit_rate'), (resA.critRate*100).toFixed(2)+'%', (resB.critRate*100).toFixed(2)+'%', ((resB.critRate-resA.critRate)*100).toFixed(2)+'%'],
      [window.tAffix('crit_dmg'), (resA.critDmg*100).toFixed(1)+'%', (resB.critDmg*100).toFixed(1)+'%', ((resB.critDmg-resA.critDmg)*100).toFixed(1)+'%'],
      [`${window.tAffix('sp_echo')} / ${window.tAffix('sp_stability')}`, `${(resA.stats.echo*100).toFixed(1)}% / ${(resA.stats.consistency*100).toFixed(1)}%`, `${(resB.stats.echo*100).toFixed(1)}% / ${(resB.stats.consistency*100).toFixed(1)}%`, '—'],
      [window.tAffix('sp_punish'), (resA.stats.smite*100).toFixed(2)+'%', (resB.stats.smite*100).toFixed(2)+'%', ((resB.stats.smite-resA.stats.smite)*100).toFixed(2)+'%'],
      [`${fam==='mage'?window.tAffix('elem_pen'):window.tAffix('armor_pen')} / ${window.tAffix('sp_shred')}`, `${(resA.stats[penKey]*100).toFixed(1)}% / ${(resA.stats.shatter*100).toFixed(1)}%`, `${(resB.stats[penKey]*100).toFixed(1)}% / ${(resB.stats.shatter*100).toFixed(1)}%`, '—']
    ];
    document.getElementById('dpsStatBody').innerHTML = statRows.map(([k, a, b, d]) => `
      <tr><td>${k}</td><td class="num">${a}</td><td class="num" style="color:${a!==b?'var(--cyan)':'var(--text)'};">${b}</td><td class="num small-note">${d}</td></tr>`).join('');

    // Auto Benchmark Table
    const c3 = 6*costs.basic_talisman_core.eff + costs.advanced_talisman_core.eff;
    const c4 = c3 + costs.expert_talisman_core.eff;
    const liveOrion5 = window.getLiveOrion5Price();
    const needBeltCost = dpsState.A.eq.belt.id ? 0 : liveOrion5;
    const beltNote = needBeltCost > 0
      ? L(`含${window.tItem('orions_belt')}+5 ${window.fmtGold(liveOrion5)}`, `含${window.tItem('orions_belt')}+5 ${window.fmtGold(liveOrion5)}`, `incl. ${window.tItem('orions_belt')} +5`)
      : L('沿用現有腰帶', '沿用现有腰带', 'uses equipped belt');

    const c3Star2Pure  = c3 + 11.71*costs.reshaping_orb.eff;
    const c3Star3Pure  = c3 + 214.1*costs.reshaping_orb.eff;
    const c3Star3Focus = c3 + 5.35*costs.reshaping_orb.eff + 7.99*costs.focus_orb.eff;
    const cMidStone3   = c4 + 9.56*costs.reshaping_orb.eff + 5.40*costs.focus_orb.eff;
    const cMidStone4   = c4 + 9.56*costs.reshaping_orb.eff + 19.04*costs.focus_orb.eff;
    const cG6SpRouteB  = c4 + 26.05*costs.reshaping_orb.eff + 2*costs.binding_orb.eff + 21.34*costs.reforging_orb.eff + 4.0*costs.exchange_orb.eff;

    const wId = dpsState.A.eq.main_hand.id;
    const wE = dpsState.A.eq.main_hand.enh;
    const wNextE = Math.min(20, wE + 1);
    const wUpg = window.calcWeaponUpgradeCost(wId, wE);
    const wLiveDiff = (wUpg && isFinite(wUpg.cost) && wUpg.cost > 0) ? wUpg.cost : 50e8;
    const wCostLabel = (wUpg && isFinite(wUpg.cost) && wUpg.cost > 0)
      ? `${window.fmtGold(wLiveDiff)}<div class="small-note" style="font-size:0.72rem;">${wUpg.label}</div>`
      : `${L('暫估 5B','暂估 5B','Est. 5B')}`;

    const midSets = fam === 'ranged' ? {
      s1: [{id:'ranged_dmg',g:4},{id:'crit_dmg',g:3},{id:'atk_speed',g:2},{id:'',g:1}],
      s2: [{id:'atk_speed',g:4},{id:'auto_dmg',g:3},{id:'phys_amp',g:2},{id:'',g:1}],
      s3: [{id:'crit_dmg',g:4},{id:'ranged_dmg',g:3},{id:'crit_rate',g:2},{id:'',g:1}],
      top4: [
        [{id:'ranged_dmg',g:4},{id:'atk_speed',g:3},{id:'crit_dmg',g:2},{id:'auto_dmg',g:2}],
        [{id:'atk_speed',g:4},{id:'crit_dmg',g:3},{id:'phys_amp',g:2},{id:'crit_rate',g:2}],
        [{id:'auto_dmg',g:4},{id:'ranged_dmg',g:3},{id:'phys_amp',g:2},{id:'ability_dmg',g:2}]
      ],
      g6Stat1: 'atk_speed', g6Stat2: 'crit_dmg',
      b3_2: [[{id:'ranged_dmg',g:2},{id:'crit_dmg',g:2},{id:'',g:1},{id:'',g:1}],[{id:'atk_speed',g:2},{id:'auto_dmg',g:1},{id:'',g:1},{id:'',g:1}],[{id:'phys_amp',g:2},{id:'crit_rate',g:1},{id:'',g:1},{id:'',g:1}]],
      b3_3p: [[{id:'ranged_dmg',g:2},{id:'crit_dmg',g:2},{id:'atk_speed',g:1},{id:'',g:1}],[{id:'atk_speed',g:2},{id:'auto_dmg',g:2},{id:'phys_amp',g:1},{id:'',g:1}],[{id:'crit_dmg',g:2},{id:'ranged_dmg',g:2},{id:'crit_rate',g:1},{id:'',g:1}]],
      b3_3f: [[{id:'ranged_dmg',g:4},{id:'crit_dmg',g:2},{id:'atk_speed',g:1},{id:'',g:1}],[{id:'atk_speed',g:4},{id:'auto_dmg',g:2},{id:'phys_amp',g:1},{id:'',g:1}],[{id:'crit_dmg',g:4},{id:'ranged_dmg',g:2},{id:'crit_rate',g:1},{id:'',g:1}]]
    } : (fam === 'melee' ? {
      s1: [{id:'melee_dmg',g:4},{id:'atk_speed',g:3},{id:'auto_dmg',g:2},{id:'',g:1}],
      s2: [{id:'atk_speed',g:4},{id:'phys_amp',g:3},{id:'crit_rate',g:2},{id:'',g:1}],
      s3: [{id:'auto_dmg',g:4},{id:'crit_dmg',g:3},{id:'melee_dmg',g:2},{id:'',g:1}],
      top4: [
        [{id:'melee_dmg',g:4},{id:'atk_speed',g:3},{id:'auto_dmg',g:2},{id:'phys_amp',g:2}],
        [{id:'atk_speed',g:4},{id:'auto_dmg',g:3},{id:'crit_rate',g:2},{id:'crit_dmg',g:2}],
        [{id:'phys_amp',g:4},{id:'melee_dmg',g:3},{id:'crit_dmg',g:2},{id:'ability_dmg',g:2}]
      ],
      g6Stat1: 'atk_speed', g6Stat2: 'auto_dmg',
      b3_2: [[{id:'melee_dmg',g:2},{id:'atk_speed',g:2},{id:'',g:1},{id:'',g:1}],[{id:'auto_dmg',g:2},{id:'phys_amp',g:1},{id:'',g:1},{id:'',g:1}],[{id:'crit_rate',g:2},{id:'crit_dmg',g:1},{id:'',g:1},{id:'',g:1}]],
      b3_3p: [[{id:'melee_dmg',g:2},{id:'atk_speed',g:2},{id:'auto_dmg',g:1},{id:'',g:1}],[{id:'atk_speed',g:2},{id:'phys_amp',g:2},{id:'crit_rate',g:1},{id:'',g:1}],[{id:'auto_dmg',g:2},{id:'crit_dmg',g:2},{id:'melee_dmg',g:1},{id:'',g:1}]],
      b3_3f: [[{id:'melee_dmg',g:4},{id:'atk_speed',g:2},{id:'auto_dmg',g:1},{id:'',g:1}],[{id:'atk_speed',g:4},{id:'phys_amp',g:2},{id:'crit_rate',g:1},{id:'',g:1}],[{id:'auto_dmg',g:4},{id:'crit_dmg',g:2},{id:'melee_dmg',g:1},{id:'',g:1}]]
    } : {
      s1: [{id:'elem_amp',g:4},{id:'crit_dmg',g:3},{id:'magic_dmg',g:2},{id:'',g:1}],
      s2: [{id:'cast_speed',g:4},{id:'ability_haste',g:3},{id:'crit_rate',g:2},{id:'',g:1}],
      s3: [{id:'magic_dmg',g:4},{id:'ability_dmg',g:3},{id:'elem_amp',g:2},{id:'',g:1}],
      top4: [
        [{id:'ability_dmg',g:4},{id:'elem_amp',g:3},{id:'cast_speed',g:2},{id:'magic_dmg',g:2}],
        [{id:'elem_amp',g:4},{id:'cast_speed',g:3},{id:'crit_rate',g:2},{id:'ability_haste',g:2}],
        [{id:'magic_dmg',g:4},{id:'ability_dmg',g:3},{id:'crit_dmg',g:2},{id:'cast_speed',g:2}]
      ],
      g6Stat1: 'ability_dmg', g6Stat2: 'cast_speed',
      b3_2: [[{id:'elem_amp',g:2},{id:'crit_dmg',g:2},{id:'',g:1},{id:'',g:1}],[{id:'cast_speed',g:2},{id:'ability_haste',g:1},{id:'',g:1},{id:'',g:1}],[{id:'magic_dmg',g:2},{id:'ability_dmg',g:1},{id:'',g:1},{id:'',g:1}]],
      b3_3p: [[{id:'elem_amp',g:2},{id:'crit_dmg',g:2},{id:'magic_dmg',g:1},{id:'',g:1}],[{id:'cast_speed',g:2},{id:'ability_haste',g:2},{id:'crit_rate',g:1},{id:'',g:1}],[{id:'magic_dmg',g:2},{id:'ability_dmg',g:2},{id:'elem_amp',g:1},{id:'',g:1}]],
      b3_3f: [[{id:'elem_amp',g:4},{id:'crit_dmg',g:2},{id:'magic_dmg',g:1},{id:'',g:1}],[{id:'cast_speed',g:4},{id:'ability_haste',g:2},{id:'crit_rate',g:1},{id:'',g:1}],[{id:'magic_dmg',g:4},{id:'ability_dmg',g:2},{id:'elem_amp',g:1},{id:'',g:1}]]
    });

    function costWithBreak(total, breakText) {
      return `${window.fmtGold(total)}<div class="small-note" style="font-size:0.71rem;">${breakText}</div>`;
    }

    const nResh = window.tItem('reshaping_orb');
    const nRef  = window.tItem('reforging_orb');
    const nFoc  = window.tItem('focus_orb');
    const nRtB  = L('路線B', '路线B', 'Route B');
    const nSp4  = L('4選1✦', '4选1✦', '4-of-6 ✦');

    const benchSpecs = [
      {
        name: `⚔️ ${L('主手武器強化 +1 階','主手武器强化 +1 阶','Weapon +1')} (${getEqName(wId)} +${wE}→+${wNextE})`,
        cost: wLiveDiff, costLabel: wCostLabel,
        apply: c => { c.eq.main_hand.enh = wNextE; }
      },
      {
        name: `🟦 3× 3★ ${L('藍石（各 2 有效，純重塑）','蓝石（各 2 有效，纯重塑）','Blue (2/3 good, Reshaping)')} (${beltNote})`,
        cost: needBeltCost + 3*c3Star2Pure,
        costLabel: costWithBreak(needBeltCost + 3*c3Star2Pure, `3★ + 11.7× ${nResh}`),
        apply: c => { if (!c.eq.belt.id) c.eq.belt={id:'orions_belt',enh:5}; c.talismans[0]=cloneCfg(midSets.b3_2[0]); c.talismans[1]=cloneCfg(midSets.b3_2[1]); c.talismans[2]=cloneCfg(midSets.b3_2[2]); }
      },
      {
        name: `🟦 3× 3★ ${L('藍石（各 3/3 全有效，重塑G4+專注）','蓝石（各 3/3 全有效，重塑G4+专注）','Blue (3/3 good, G4 + Focus)')} (${beltNote})`,
        cost: needBeltCost + 3*c3Star3Focus,
        costLabel: costWithBreak(needBeltCost + 3*c3Star3Focus, `3★ + 5.4× ${nResh} + 8.0× ${nFoc}`),
        apply: c => { if (!c.eq.belt.id) c.eq.belt={id:'orions_belt',enh:5}; c.talismans[0]=cloneCfg(midSets.b3_3f[0]); c.talismans[1]=cloneCfg(midSets.b3_3f[1]); c.talismans[2]=cloneCfg(midSets.b3_3f[2]); }
      },
      {
        name: `💎 1× 4★ ${L('寫實中階石（3有效+1廢，G4+G3）','写实中阶石（3有效+1废，G4+G3）','Realistic Mid (3 good, G4+G3)')} (${beltNote})`,
        cost: needBeltCost + cMidStone3,
        costLabel: costWithBreak(needBeltCost + cMidStone3, `4★ + 9.6× ${nResh} + 5.4× ${nFoc}`),
        apply: c => { if (!c.eq.belt.id) c.eq.belt={id:'orions_belt',enh:5}; c.talismans[0]=cloneCfg(midSets.s1); }
      },
      {
        name: `💎 3× 4★ ${L('寫實中階石（各 3 有效，G4+G3）','写实中阶石（各 3 有效，G4+G3）','Realistic Mid (3 good each)')} (${beltNote})`,
        cost: needBeltCost + 3*cMidStone3,
        costLabel: costWithBreak(needBeltCost + 3*cMidStone3, `3× (4★ + 9.6× ${nResh} + 5.4× ${nFoc})`),
        apply: c => { if (!c.eq.belt.id) c.eq.belt={id:'orions_belt',enh:5}; c.talismans[0]=cloneCfg(midSets.s1); c.talismans[1]=cloneCfg(midSets.s2); c.talismans[2]=cloneCfg(midSets.s3); }
      },
      {
        name: `👑 3× 4★ ${L('頂配中階石（各 4/4 全核心）','顶配中阶石（各 4/4 全核心）','BiS Mid (4/4 core each)')} (${beltNote})`,
        cost: needBeltCost + 3*cMidStone4,
        costLabel: costWithBreak(needBeltCost + 3*cMidStone4, `3× (4★ + 9.6× ${nResh} + 19.0× ${nFoc})`),
        apply: c => { if (!c.eq.belt.id) c.eq.belt={id:'orions_belt',enh:5}; c.talismans[0]=cloneCfg(midSets.top4[0]); c.talismans[1]=cloneCfg(midSets.top4[1]); c.talismans[2]=cloneCfg(midSets.top4[2]); }
      },
      {
        name: `✨ G1 ${window.tAffix('sp_echo')} (4★, ${beltNote})`,
        cost: needBeltCost + c4 + 26.05*costs.reshaping_orb.eff,
        costLabel: costWithBreak(needBeltCost + c4 + 26.05*costs.reshaping_orb.eff, `4★ + 26.1× ${nResh} (${nSp4})`),
        apply: c => { if (!c.eq.belt.id) c.eq.belt={id:'orions_belt',enh:5}; c.talismans[0]=[{id:'sp_echo',g:1},{id:'',g:1},{id:'',g:1},{id:'',g:1}]; }
      },
      {
        name: `🌟 G6 ${window.tAffix('sp_echo')} (4★, ${beltNote})`,
        cost: needBeltCost + cG6SpRouteB,
        costLabel: costWithBreak(needBeltCost + cG6SpRouteB, `4★ + 26.1× ${nResh} + ${nRtB}`),
        apply: c => { if (!c.eq.belt.id) c.eq.belt={id:'orions_belt',enh:5}; c.talismans[0]=[{id:'sp_echo',g:6},{id:'',g:1},{id:'',g:1},{id:'',g:1}]; }
      },
      ...(fam !== 'mage' ? [{
        name: `🌟 G6 ${window.tAffix('sp_stability')} (4★, ${beltNote})`,
        cost: needBeltCost + cG6SpRouteB,
        costLabel: costWithBreak(needBeltCost + cG6SpRouteB, `4★ + 26.1× ${nResh} + ${nRtB}`),
        apply: c => { if (!c.eq.belt.id) c.eq.belt={id:'orions_belt',enh:5}; c.talismans[0]=[{id:'sp_stability',g:6},{id:'',g:1},{id:'',g:1},{id:'',g:1}]; }
      }] : []),
      {
        name: `✨ G1 ${window.tAffix('sp_punish')} (4★, ${beltNote})`,
        cost: needBeltCost + c4 + 26.05*costs.reshaping_orb.eff,
        costLabel: costWithBreak(needBeltCost + c4 + 26.05*costs.reshaping_orb.eff, `4★ + 26.1× ${nResh} (${nSp4})`),
        apply: c => { if (!c.eq.belt.id) c.eq.belt={id:'orions_belt',enh:5}; c.talismans[0]=[{id:'sp_punish',g:1},{id:'',g:1},{id:'',g:1},{id:'',g:1}]; }
      },
      {
        name: `🌟 G6 ${window.tAffix('sp_punish')} (4★, ${beltNote})`,
        cost: needBeltCost + cG6SpRouteB,
        costLabel: costWithBreak(needBeltCost + cG6SpRouteB, `4★ + 26.1× ${nResh} + ${nRtB}`),
        apply: c => { if (!c.eq.belt.id) c.eq.belt={id:'orions_belt',enh:5}; c.talismans[0]=[{id:'sp_punish',g:6},{id:'',g:1},{id:'',g:1},{id:'',g:1}]; }
      },
      {
        name: `🔥 G6 ${window.tAffix(midSets.g6Stat1)} (4★, ${beltNote})`,
        cost: needBeltCost + c4 + 16.13*costs.reforging_orb.eff + 2.93*costs.focus_orb.eff,
        costLabel: costWithBreak(needBeltCost + c4 + 16.13*costs.reforging_orb.eff + 2.93*costs.focus_orb.eff, `4★ + 16.1× ${nRef} + 2.9× ${nFoc}`),
        apply: c => { if (!c.eq.belt.id) c.eq.belt={id:'orions_belt',enh:5}; c.talismans[0]=[{id:midSets.g6Stat1,g:6},{id:'',g:1},{id:'',g:1},{id:'',g:1}]; }
      },
      {
        name: `🔥 G6 ${window.tAffix(midSets.g6Stat2)} (4★, ${beltNote})`,
        cost: needBeltCost + c4 + 16.13*costs.reforging_orb.eff + 2.93*costs.focus_orb.eff,
        costLabel: costWithBreak(needBeltCost + c4 + 16.13*costs.reforging_orb.eff + 2.93*costs.focus_orb.eff, `4★ + 16.1× ${nRef} + 2.9× ${nFoc}`),
        apply: c => { if (!c.eq.belt.id) c.eq.belt={id:'orions_belt',enh:5}; c.talismans[0]=[{id:midSets.g6Stat2,g:6},{id:'',g:1},{id:'',g:1},{id:'',g:1}]; }
      }
    ];

    const benchRows = benchSpecs.map(sp => {
      const tmp = cloneCfg(dpsState.A);
      sp.apply(tmp);
      const out = computeSteadyDps(tmp, t, hp, res, eva);
      const gainPct = resA.totalDps > 0 ? ((out.totalDps - resA.totalDps) / resA.totalDps) * 100 : 0;
      const per10Yi = sp.cost > 0 ? gainPct / (sp.cost / 1e9) : 0;
      return { ...sp, newDps: out.totalDps, gainPct, per10Yi };
    }).sort((a, b) => b.per10Yi - a.per10Yi);

    const bestTag = L('CP王', '性价比王', 'Best ROI');
    document.getElementById('dpsBenchBody').innerHTML = benchRows.map((r, idx) => `
      <tr ${idx === 0 ? 'style="background:rgba(52,211,153,0.08);"' : ''}>
        <td>${idx === 0 ? `<span class="tag buy">${bestTag}</span> ` : ''}<strong>${r.name}</strong></td>
        <td class="num">${r.newDps.toFixed(1)}</td>
        <td class="num" style="color:var(--green);font-weight:700;">+${r.gainPct.toFixed(2)}%</td>
        <td class="num small-note">${r.costLabel || window.fmtGold(r.cost)}</td>
        <td class="num" style="color:var(--gold);font-weight:700;">+${r.per10Yi.toFixed(2)}% / 1B</td>
      </tr>`).join('');
  }

  window.renderDpsTab = function(costs) {
    renderDpsAbilityQuickBar();
    renderDpsEditor();
    renderDpsOutputs(costs);
  };

  window.dpsApplyMonsterPreset = function(preset) {
    dpsState.targets = 1;
    dpsState.enemyHp = 10000;
    dpsState.enemyRes = preset === 'd4t0' ? 100 : 0;
    dpsState.enemyEvasion = preset === 'd4t0' ? 500 : 0;
    document.getElementById('dpsTargets').value = String(dpsState.targets);
    document.getElementById('dpsEnemyHp').value = String(dpsState.enemyHp);
    document.getElementById('dpsEnemyRes').value = String(dpsState.enemyRes);
    document.getElementById('dpsEnemyEvasion').value = String(dpsState.enemyEvasion);
    renderDpsOutputs(window.computeCosts());
  };

  document.addEventListener('DOMContentLoaded', () => {
    const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('change', fn); };
    bind('dpsTargets', e => { dpsState.targets = Number(e.target.value); renderDpsOutputs(window.computeCosts()); });
    bind('dpsEnemyHp', e => { dpsState.enemyHp = Number(e.target.value); renderDpsOutputs(window.computeCosts()); });
    bind('dpsEnemyRes', e => { dpsState.enemyRes = Number(e.target.value); renderDpsOutputs(window.computeCosts()); });
    const eva = document.getElementById('dpsEnemyEvasion');
    if (eva) eva.addEventListener('input', e => { dpsState.enemyEvasion = Math.max(0, Number(e.target.value) || 0); renderDpsOutputs(window.computeCosts()); });
    const costIn = document.getElementById('dpsUpgradeCostYi');
    if (costIn) costIn.addEventListener('input', e => { dpsState.upgradeCostYi = Number(e.target.value) || 0; renderDpsOutputs(window.computeCosts()); });
  });
})();

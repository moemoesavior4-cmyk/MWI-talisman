// ===================== SHARED GAME CONSTANTS & SHARED SETTINGS =====================
window.GRADE_MULT = { 1: 1.0, 2: 1.5, 3: 2.0, 4: 2.5, 5: 3.0, 6: 4.0 };
window.REFORGE_G_PROB = { 1: 32/63, 2: 16/63, 3: 8/63, 4: 4/63, 5: 2/63, 6: 1/63 };
window.RESHAPE_G_PROB = { 1: 8/15, 2: 4/15, 3: 2/15, 4: 1/15, 5: 0, 6: 0 };

// Exact MWI Enhancement Bonus Table (+0 to +20, Pouches & Belts receive 1x bonus)
window.ENH_BONUS = [
  0.000, 0.020, 0.042, 0.066, 0.092, 0.120,
  0.150, 0.182, 0.216, 0.252, 0.290, 0.334,
  0.384, 0.440, 0.502, 0.570, 0.644, 0.724,
  0.810, 0.902, 1.000
];

// Exact in-game Crafting Recipes (shared across Combat & Skilling talismans)
// base = non-stackable 1x upgrade base (NOT reduced by Artisan Tea)
window.RECIPES = [
  { id: 'basic_talisman_core', lv: 100, mats: { eternal_cheese: 200, ancient_lumber: 200 } },
  { id: 'advanced_talisman_core', lv: 105, mats: { elder_eye: 10, eternal_cheese: 300, ancient_lumber: 300 }, base: 'basic_talisman_core' },
  { id: 'expert_talisman_core', lv: 110, mats: { dracos_eye: 10, eternal_cheese: 400, ancient_lumber: 400 }, base: 'advanced_talisman_core' },
  { id: 'reshaping_orb', lv: 100, mats: { ancient_lumber: 100, dragon_leather: 100, ethereal_fabric: 100 } },
  { id: 'reforging_orb', lv: 102, mats: { creation_rune: 4, change_rune: 4, destruction_rune: 4, star_fragment: 100 }, base: 'reshaping_orb' },
  { id: 'focus_orb', lv: 104, mats: { creation_rune: 5, destruction_rune: 5, power_rune: 10, pearl: 80, amber: 80, garnet: 80, jade: 80, amethyst: 80, moonstone: 80 }, base: 'reshaping_orb' },
  { id: 'mutation_orb', lv: 106, mats: { change_rune: 15, destruction_rune: 15, power_rune: 15, chaos_rune: 8, dragon_scale: 500 }, base: 'reshaping_orb' },
  { id: 'exchange_orb', lv: 108, mats: { change_rune: 20, power_rune: 20, chaos_rune: 10, purity_rune: 5, sunstone: 100 }, base: 'reshaping_orb' },
  { id: 'attunement_orb', lv: 110, mats: { creation_rune: 20, chaos_rune: 15, purity_rune: 10, balance_rune: 10, infinity_rune: 3, mirror_of_protection: 6 }, base: 'reshaping_orb' },
  { id: 'binding_orb', lv: 112, mats: { power_rune: 50, chaos_rune: 20, purity_rune: 20, balance_rune: 20, infinity_rune: 15, philosophers_stone: 1 }, base: 'reshaping_orb' },
];

window.RUNES = [
  'chaos_rune','power_rune','purity_rune','infinity_rune',
  'change_rune','balance_rune','creation_rune','destruction_rune'
];

window.BELT_OPTIONS = [
  { base: 0,    id: '',                   slots: 0, reqLv: 0 },
  { base: 10,   id: 'talisman_belt',      slots: 1, reqLv: 1000 },
  { base: 15,   id: 'dragon_belt',        slots: 2, reqLv: 1250 },
  { base: 20,   id: 'orions_belt',        slots: 3, reqLv: 1500 },
  { base: 21.6, id: 'orions_belt_refined',slots: 3, reqLv: 1500 }
];

// Embedded live snapshot fallback
window.FALLBACK_MARKET = {
  timestamp: 1798286760,
  items: {
    basic_talisman_core:{a:54400000,b:47840000}, advanced_talisman_core:{a:130500000,b:115200000}, expert_talisman_core:{a:512000000,b:104400000},
    reshaping_orb:{a:35040000,b:25100000}, reforging_orb:{a:156600000,b:50200000}, focus_orb:{a:293000000,b:4048000},
    mutation_orb:{a:380800000,b:5140000}, exchange_orb:{a:346800000,b:6050000}, attunement_orb:{a:449600000,b:8040000}, binding_orb:{a:-1,b:10080000},
    eternal_cheese:{a:102800,b:98800}, ancient_lumber:{a:162600,b:159000}, ethereal_fabric:{a:187200,b:179400},
    dragon_leather:{a:35880,b:34680}, dragon_scale:{a:1816,b:1808}, elder_eye:{a:580000,b:562000}, dracos_eye:{a:33480000,b:27000000},
    star_fragment:{a:10280,b:6200}, pearl:{a:11920,b:11720}, amber:{a:18960,b:18880}, garnet:{a:26300,b:26200}, jade:{a:26200,b:26100},
    amethyst:{a:26400,b:26300}, moonstone:{a:38880,b:38720}, sunstone:{a:39520,b:39360},
    mirror_of_protection:{a:9400000,b:9160000}, philosophers_stone:{a:490000000,b:480000000}, philosophers_mirror:{a:592000000,b:574000000},
    creation_rune:{a:7150000,b:3516000}, change_rune:{a:6175000,b:4352000}, destruction_rune:{a:11920000,b:10240000},
    power_rune:{a:2750000,b:2660000}, chaos_rune:{a:2510000,b:2144000}, purity_rune:{a:4900000,b:4608000},
    balance_rune:{a:6450000,b:4736000}, infinity_rune:{a:5980000,b:4016000},
    talisman_belt:{a:159000000,b:141000000}, dragon_belt:{a:520000000,b:440000000}, orions_belt:{a:1495000000,b:592000000}
  },
  raw: {"/items/philosophers_mirror":{"0":{"a":592000000,"b":576000000}},"/items/talisman_belt":{"5":{"a":306000000,"b":300000000},"0":{"a":154800000,"b":140000000}},"/items/dragon_belt":{"5":{"a":600000000,"b":110000000},"0":{"a":454400000,"b":408000000}},"/items/orions_belt":{"5":{"a":1710000000,"b":855000000},"10":{"a":5600000000,"b":1530000000},"0":{"a":-1,"b":756000000}},"/items/blazing_trident":{"0":{"a":214400000,"b":198400000},"5":{"a":224000000,"b":-1},"7":{"a":250000000,"b":228000000},"8":{"a":336000000,"b":-1},"10":{"a":500000000,"b":480000000},"12":{"a":1400000000,"b":1300000000},"13":{"a":2650000000,"b":2500000000},"14":{"a":4800000000,"b":-1}},"/items/blooming_trident":{"0":{"a":232000000,"b":208800000},"5":{"a":250000000,"b":-1},"6":{"a":270000000,"b":-1},"7":{"a":290000000,"b":240000000},"8":{"a":342000000,"b":300000000},"10":{"a":550000000,"b":510000000},"11":{"a":870000000,"b":765000000},"12":{"a":1450000000,"b":-1},"13":{"a":2700000000,"b":2600000000}},"/items/chaotic_flail":{"0":{"a":244000000,"b":232000000},"5":{"a":275000000,"b":-1},"7":{"a":285000000,"b":260000000},"8":{"a":330000000,"b":-1},"10":{"a":612500000,"b":520000000},"12":{"a":1450000000,"b":1350000000},"13":{"a":-1,"b":2650000000},"14":{"a":5000000000,"b":4400000000}},"/items/cursed_bow":{"0":{"a":240000000,"b":224000000},"5":{"a":265000000,"b":-1},"6":{"a":285000000,"b":-1},"7":{"a":255000000,"b":224000000},"8":{"a":376000000,"b":312000000},"10":{"a":580000000,"b":510000000},"11":{"a":940000000,"b":-1},"12":{"a":1530000000,"b":1300000000},"13":{"a":-1,"b":2750000000},"14":{"a":5200000000,"b":-1}},"/items/furious_spear":{"0":{"a":230400000,"b":-1},"5":{"a":245000000,"b":-1},"6":{"a":265000000,"b":-1},"7":{"a":260000000,"b":236000000},"8":{"a":392000000,"b":-1},"10":{"a":520000000,"b":-1},"11":{"a":920000000,"b":590000000},"12":{"a":1375000000,"b":-1},"13":{"a":2600000000,"b":2550000000},"14":{"a":4800000000,"b":-1}},"/items/griffin_bulwark":{"0":{"a":266000000,"b":248000000},"5":{"a":285000000,"b":236000000},"6":{"a":312000000,"b":-1},"7":{"a":324000000,"b":285000000},"8":{"a":368000000,"b":318000000},"10":{"a":560000000,"b":510000000},"12":{"a":1590000000,"b":1375000000},"14":{"a":5600000000,"b":-1}},"/items/regal_sword":{"0":{"a":220800000,"b":197600000},"5":{"a":255000000,"b":-1},"6":{"a":265000000,"b":-1},"7":{"a":270000000,"b":220000000},"8":{"a":336000000,"b":290000000},"9":{"a":500000000,"b":-1},"10":{"a":570000000,"b":520000000},"11":{"a":900000000,"b":795000000},"12":{"a":1500000000,"b":1300000000},"13":{"a":2850000000,"b":2450000000},"14":{"a":6250000000,"b":-1}},"/items/rippling_trident":{"0":{"a":209600000,"b":200000000},"1":{"a":212000000,"b":-1},"5":{"a":224000000,"b":196000000},"6":{"a":245000000,"b":-1},"7":{"a":245000000,"b":-1},"8":{"a":295000000,"b":-1},"10":{"a":500000000,"b":-1},"11":{"a":870000000,"b":780000000},"12":{"a":1425000000,"b":-1},"13":{"a":2600000000,"b":2320000000},"14":{"a":5100000000,"b":-1}},"/items/sundering_crossbow":{"0":{"a":239200000,"b":219200000},"5":{"a":265000000,"b":236000000},"6":{"a":295000000,"b":-1},"7":{"a":270000000,"b":236000000},"8":{"a":330000000,"b":306000000},"10":{"a":540000000,"b":510000000},"11":{"a":-1,"b":795000000},"12":{"a":1500000000,"b":1325000000},"13":{"a":2800000000,"b":2550000000},"14":{"a":5200000000,"b":-1}},"/items/taurus_slasher":{"0":{"a":-1,"b":150000000},"7":{"a":600000000,"b":-1},"10":{"a":1425000000,"b":725000000},"14":{"a":-1,"b":6000000000}},"/items/magicians_hat":{"7":{"a":96000000,"b":85500000},"12":{"a":1020000000,"b":795000000},"9":{"a":200000000,"b":-1},"11":{"a":-1,"b":448000000},"5":{"a":81000000,"b":68750000},"8":{"a":125000000,"b":-1},"2":{"a":81000000,"b":-1},"14":{"a":3760000000,"b":-1},"0":{"a":71000000,"b":67500000},"10":{"a":260000000,"b":240000000},"13":{"a":1680000000,"b":-1}},"/items/royal_fire_robe_top":{"7":{"a":108000000,"b":96000000},"12":{"a":1040000000,"b":920000000},"5":{"a":-1,"b":76500000},"14":{"a":4080000000,"b":-1},"0":{"a":71500000,"b":69250000},"6":{"a":92000000,"b":-1},"10":{"a":318000000,"b":306000000},"13":{"a":2040000000,"b":1800000000}},"/items/royal_fire_robe_bottoms":{"7":{"a":87000000,"b":76500000},"12":{"a":920000000,"b":-1},"11":{"a":662500000,"b":-1},"5":{"a":65000000,"b":53000000},"8":{"a":125000000,"b":-1},"0":{"a":61500000,"b":56800000},"6":{"a":76500000,"b":-1},"10":{"a":300000000,"b":280000000},"13":{"a":2120000000,"b":-1}},"/items/chrono_gloves":{"12":{"a":118000000,"b":100000000},"7":{"a":12500000,"b":12250000},"5":{"a":6625000,"b":-1},"16":{"a":2800000000,"b":-1},"10":{"a":44800000,"b":40000000},"2":{"a":5900000,"b":-1},"8":{"a":22000000,"b":-1},"0":{"a":5560000,"b":5040000},"15":{"a":1350000000,"b":-1},"14":{"a":400000000,"b":208000000},"11":{"a":87000000,"b":-1},"6":{"a":12000000,"b":-1},"13":{"a":265000000,"b":-1}},"/items/pathseeker_boots":{"7":{"a":94000000,"b":75000000},"12":{"a":765000000,"b":687500000},"9":{"a":232000000,"b":-1},"8":{"a":122500000,"b":-1},"5":{"a":-1,"b":70000000},"15":{"a":4720000000,"b":-1},"14":{"a":3760000000,"b":-1},"0":{"a":76800000,"b":70000000},"6":{"a":87000000,"b":-1},"10":{"a":232000000,"b":208000000},"13":{"a":1740000000,"b":-1}},"/items/bishops_codex":{"7":{"a":94000000,"b":81000000},"12":{"a":765000000,"b":-1},"9":{"a":192000000,"b":-1},"11":{"a":432000000,"b":-1},"5":{"a":75000000,"b":70000000},"14":{"a":3120000000,"b":-1},"0":{"a":78300000,"b":70500000},"6":{"a":96000000,"b":-1},"10":{"a":245000000,"b":232000000},"13":{"a":1740000000,"b":1400000000}},"/items/guzzling_pouch":{"7":{"a":490000000,"b":440000000},"12":{"a":2750000000,"b":-1},"9":{"a":855000000,"b":725000000},"11":{"a":1680000000,"b":-1},"5":{"a":368000000,"b":330000000},"0":{"a":-1,"b":325200000},"6":{"a":416000000,"b":368000000},"10":{"a":1020000000,"b":1000000000},"8":{"a":590000000,"b":-1}},"/items/gemini_gloves":{"7":{"a":330000000,"b":216000000},"12":{"a":1710000000,"b":1620000000},"0":{"a":241000000,"b":220000000},"10":{"a":590000000,"b":530000000}}}
};

// Shared settings persisted across Combat & Skilling pages
window.SHARED_STORAGE_KEY = 'mwi_talisman_shared_v1';
window.MARKET_CACHE_KEY   = 'mwi_talisman_market_cache_v1';

window.SHARED_SETTING_KEYS = ['priceMode', 'sourceMode', 'useArtisanTea', 'guzzlingLevel', 'beltBase', 'beltEnh'];

window.loadSharedSettings = function() {
  try {
    const raw = localStorage.getItem(SHARED_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
};

window.saveSharedSettings = function(partial) {
  try {
    const cur = loadSharedSettings();
    for (const k of SHARED_SETTING_KEYS) {
      if (partial[k] !== undefined) cur[k] = partial[k];
    }
    if (partial.lang !== undefined) cur.lang = partial.lang;
    localStorage.setItem(SHARED_STORAGE_KEY, JSON.stringify(cur));
  } catch (e) {}
};

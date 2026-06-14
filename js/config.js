// ════════════════════════════════════════════════════════════
// CONFIG — 集中常量与数据表
// ════════════════════════════════════════════════════════════
var CFG = {
  W: 960, H: 540,
  HORIZON_Y: 200,
  DEPTH_MIN: 0, DEPTH_MAX: 230,
  SCALE_NEAR: 1.0, SCALE_FAR: 0.42,
  PLAYER_SPEED: 200,
  PLAYER_HP: 100,
  ATTACK_DEPTH_TOL: 26,
  ENEMY_MAX: 16,
  SPAWN_BASE: 1.35, SPAWN_MIN: 0.40,
  CAMERA_LERP: 0.09,
  TILE: 6,
  LIVES_START: 3,
  ULT_MAX: 100,
  COMBO_WINDOW: 0.55,
  PICKUP_R: 30,
  PICKUP_DEPTH_TOL: 26,
  RESPAWN_DELAY: 1.4,
  INVULN_RESPAWN: 2.0,
};

var STAGES = [
  {
    name: 'FOREST', subtitle: '森林 · 第一关',
    bg: 'forest', tier: 1,
    enemies: ['zombie', 'skeleton', 'creeper'],
    enemyMix: [0.5, 0.3, 0.2],
    killGoal: 25,
    boss: 'zombieKing',
  },
  {
    name: 'CAVERN', subtitle: '洞穴 · 第二关',
    bg: 'cave', tier: 2,
    enemies: ['spider', 'skeleton', 'enderman', 'witch', 'creeper'],
    enemyMix: [0.30, 0.22, 0.20, 0.15, 0.13],
    killGoal: 30,
    boss: 'spiderQueen',
  },
  {
    name: 'NETHER', subtitle: '下界 · 第三章',
    bg: 'nether', tier: 3,
    enemies: ['wither', 'magmaCube', 'skeleton', 'enderman', 'witch'],
    enemyMix: [0.28, 0.25, 0.17, 0.15, 0.15],
    killGoal: 35,
    boss: 'witherKing',
  },
  {
    name: 'STRONGHOLD', subtitle: '末地要塞 · 第四章',
    bg: 'stronghold', tier: 4,
    enemies: ['enderman', 'shulker', 'witherSkel', 'endermite', 'creeper'],
    enemyMix: [0.30, 0.22, 0.20, 0.16, 0.12],
    killGoal: 40,
    boss: 'witherStorm',
  },
  {
    name: 'THE_END', subtitle: '末地 · 终末之战',
    bg: 'end', tier: 5,
    enemies: ['enderman', 'endermite', 'enderDragonling', 'shulker', 'witherSkel'],
    enemyMix: [0.26, 0.18, 0.24, 0.18, 0.14],
    killGoal: 45,
    boss: 'enderDragon',
  },
  {
    name: 'OVERWORLD', subtitle: '主世界 · 第六关',
    bg: 'overworld', tier: 2,
    enemies: ['zombie', 'skeleton', 'creeper', 'witch', 'spider'],
    enemyMix: [0.32, 0.22, 0.16, 0.16, 0.14],
    killGoal: 35,
    boss: 'ironGolem',
  },
  {
    name: 'DEEP_MINE', subtitle: '深岩矿洞 · 第七关',
    bg: 'mine', tier: 3,
    enemies: ['spider', 'creeper', 'skeleton', 'witch', 'wither'],
    enemyMix: [0.30, 0.22, 0.20, 0.16, 0.12],
    killGoal: 40,
    boss: 'warden',
  },
  {
    name: 'DESERT', subtitle: '沙漠 · 第八关（终末）',
    bg: 'desert', tier: 5,
    enemies: ['husk', 'skeleton', 'creeper', 'witch', 'witherSkel'],
    enemyMix: [0.30, 0.22, 0.18, 0.16, 0.14],
    killGoal: 50,
    boss: 'mummyKing',
  },
];

var WEAPONS = {
  sword: {
    name: '木剑', color: '#dde3ea',
    damage: 22, range: 76, cd: 0.34, dur: 0.18,
    knockback: 180,
    type: 'melee',
    heavyKind: 'sweep',
    sweepRadius: 60, sweepDmgRatio: 0.5,
  },
  axe: {
    name: '铁斧', color: '#a8b5c4',
    damage: 38, range: 64, cd: 0.50, dur: 0.26,
    knockback: 320,
    type: 'melee',
    heavyKind: 'smash',
    smashRadius: 90, smashDmgRatio: 0.6,
  },
  spear: {
    name: '长矛', color: '#c0a070',
    damage: 28, range: 130, cd: 0.42, dur: 0.22,
    knockback: 140,
    type: 'melee',
    heavyKind: 'thrust',
    thrustWidth: 24,
  },
  bow: {
    name: '弓', color: '#7a5a2a',
    damage: 18, range: 640, cd: 0.48, dur: 0.18,
    knockback: 60,
    type: 'ranged',
    heavyKind: 'charged',
    projSpeed: 720, chargedProjSpeed: 1080, chargedDmgMul: 2.4,
  },
};

var ATK = {
  weakMin: 0.20,
  critChance: 0.10,
  critMul: 1.5,
  sprintBoost: 2.0,
};

var WEAPON_TIERS = {
  0: { name: '基础', dmgMul: 1.00, rangeMul: 1.00, color: '' },
  1: { name: '石',   dmgMul: 1.25, rangeMul: 1.05, color: '#a8a89a' },
  2: { name: '铁',   dmgMul: 1.55, rangeMul: 1.10, color: '#dde0e5' },
  3: { name: '钻石', dmgMul: 1.95, rangeMul: 1.15, color: '#5ee2d7' },
  4: { name: '下界合金', dmgMul: 2.55, rangeMul: 1.20, color: '#5a3a2a' },
};

var UPGRADE_STONES = {
  stone:     { name: '石锻造石',  tier: 1, color: '#a8a89a' },
  iron:      { name: '铁锻造石',  tier: 2, color: '#dde0e5' },
  diamond:   { name: '钻石锻造石', tier: 3, color: '#5ee2d7' },
  netherite: { name: '下界合金锻造石', tier: 4, color: '#5a3a2a' },
};

var INGOTS = {
  wood:     { name: '橡木木板',  color: '#9a6a2a', light: '#c08840', tier: 0, ingotFor: 0 },
  cobble:   { name: '圆石',      color: '#7a7a7a', light: '#a8a8a8', tier: 0, ingotFor: 0 },
  iron:     { name: '铁锭',      color: '#cdd2d8', light: '#ffffff', tier: 2, ingotFor: 3 },
  diamond:  { name: '钻石',      color: '#5ee2d7', light: '#aafff5', tier: 3, ingotFor: 3 },
  netherite:{ name: '下界合金碎片', color: '#5a3a2a', light: '#8a5a4a', tier: 4, ingotFor: 4 },
};

var UPGRADE_REQ = {
  1: { ingot: 'cobble',   count: 2, extra: { wood: 1 } },
  2: { ingot: 'iron',     count: 3 },
  3: { ingot: 'diamond',  count: 3 },
  4: { ingot: 'netherite',count: 4 },
};
var UPGRADE_STONE_KEY_BY_TIER = { 1: 'stone', 2: 'iron', 3: 'diamond', 4: 'netherite' };
var TIER_KEY_BY_STONE = { stone: 1, iron: 2, diamond: 3, netherite: 4 };

var ENCHANTMENTS = {
  sharpness:  { name: '锋利 I',    color: '#ffd75a', desc: '伤害 +30%' },
  piercing:   { name: '穿透 I',    color: '#5aaaff', desc: '弓/矛多穿 1 目标' },
  knockback2: { name: '击退 II',   color: '#c0c0c0', desc: '击退 ×1.6' },
  flame:      { name: '火焰附加',  color: '#ff5a3a', desc: '点燃 4s (3 伤害/s)' },
  frost:      { name: '冰霜',      color: '#5ee2d7', desc: '减速 50% 持续 2s' },
  lifesteal:  { name: '吸血',      color: '#a83a5a', desc: '回复 20% 伤害' },
  sweep:      { name: '横扫',      color: '#c87ef0', desc: '剑/斧命中 AOE +30' },
  multishot:  { name: '三重射击',  color: '#ffa030', desc: '弓射 3 支扇形箭' },
};

var FOODS = {
  apple:       { name: '苹果',   heal: 25, color: '#d92a2a', stem: '#5a3a1a' },
  bread:       { name: '面包',   heal: 50, color: '#c79a4f', stem: '#8a6428' },
  goldenApple: { name: '金苹果', heal: 100, color: '#ffd75a', stem: '#b08820' },
};

var ARMORS = {
  leather: { name: '皮甲',   maxHpAdd: 20, reduce: 0.10, color: '#9a6a3a' },
  iron:    { name: '铁甲',   maxHpAdd: 40, reduce: 0.22, color: '#cdd2d8' },
  diamond: { name: '钻石甲', maxHpAdd: 80, reduce: 0.40, color: '#5ee2d7' },
};

var COL = {
  grass_sky1: '#7ec0ee', grass_sky2: '#cfe7ff', grass_sun: '#ffe98a',
  grass_mtnF: '#5e7790', grass_mtnN: '#48627a',
  grass_tree: '#2f5a36',
  grass_g1: '#5fa84c', grass_g2: '#86c46c',
  // 第一关：森林（密林、深绿、苔藓地、蘑菇）
  forest_sky1: '#4a6e6a', forest_sky2: '#8ab6a8',
  forest_sunBeam: 'rgba(220,255,200,0.18)',
  forest_canopy1: '#0e2018', forest_canopy2: '#16341f',
  forest_mtnF: '#1c3a28', forest_mtnN: '#0e2218',
  forest_trunk: '#3a2410', forest_trunkDk: '#1f1208',
  forest_leaf: '#1f5a2a', forest_leafHi: '#3d8a45', forest_leafDk: '#143a1c',
  forest_bush: '#244a26',
  forest_fern: '#2f6a35',
  forest_g1: '#2a5a2d', forest_g2: '#3f7a3a',
  forest_mossPatch: '#5a8a3a',
  forest_mushroomCap: '#a83a2a', forest_mushroomStem: '#e8d8b0',
  forest_fog: 'rgba(180,210,190,0.14)',
  cave_sky1: '#1a1828', cave_sky2: '#3a3550',
  cave_torch: '#ffaa44',
  cave_rock1: '#3d3a4a', cave_rock2: '#26242f',
  cave_floor1: '#6b5d52', cave_floor2: '#544a42',
  nether_sky1: '#3a0a0a', nether_sky2: '#7a1a05',
  nether_glow: '#ffaa3a',
  nether_mtn1: '#1a0a0a', nether_mtn2: '#2a0e0a',
  nether_lava: '#ff5a18',
  nether_floor1: '#5a1010', nether_floor2: '#3a0808',
  stronghold_sky1: '#080814', stronghold_sky2: '#1a1832',
  stronghold_torch: '#c87ef0',
  stronghold_rock1: '#2a2438', stronghold_rock2: '#1a1626',
  stronghold_obsidian: '#0a0a14',
  stronghold_floor1: '#26223a', stronghold_floor2: '#1a1626',
  end_sky1: '#000010', end_sky2: '#1a0838',
  end_mtn1: '#2a1a4a', end_mtn2: '#3a2a6a',
  end_obsidian: '#1a0a2a',
  end_floor1: '#1a1430', end_floor2: '#0a0820',
  end_chorus: '#c87ef0',
  overworld_sky1: '#4ea8d8', overworld_sky2: '#bfe4f2',
  overworld_sun: '#fff2a8', overworld_cloud: 'rgba(255,255,255,0.85)',
  overworld_mtnF: '#6a8a55', overworld_mtnN: '#4e6a3e',
  overworld_tree: '#2f5a36', overworld_leaf: '#3d8a45',
  overworld_g1: '#5fa84c', overworld_g2: '#86c46c',
  overworld_house: '#8a5a3a', overworld_houseDk: '#5a3a24', overworld_roof: '#9a3a2a',
  mine_sky1: '#0a0a14', mine_sky2: '#1a1622',
  mine_torch: '#ffd066',
  mine_rock1: '#3a3540', mine_rock2: '#221f28',
  mine_ore_coal: '#1a1a1f', mine_ore_iron: '#c8a890', mine_ore_gold: '#ffd84a', mine_ore_diamond: '#5cf0e0',
  mine_floor1: '#2a2630', mine_floor2: '#1a1620',
  mine_crystal: '#a080ff',
  desert_sky1: '#f0a060', desert_sky2: '#fce0a8',
  desert_sun: '#ffe066', desert_cloud: 'rgba(255,235,200,0.55)',
  desert_duneF: '#e0a85a', desert_duneN: '#c0884a',
  desert_sand1: '#e8c478', desert_sand2: '#c89858',
  desert_pyramid: '#a8804a', desert_pyramidDk: '#6a4828',
  desert_oasis: '#5cb8a8', desert_palm: '#3a6a3a', desert_palmTrunk: '#6a4828',
  desert_cactus: '#3f7a3f', desert_cactusDk: '#2a5a2a',
  shadow: 'rgba(0,0,0,0.38)',
};

var PAL = {
  steve: {
    // 校准自 steve.jpeg 实采像素
    hair:       '#3F2A14',  // 深棕色发
    hairDk:     '#2A1A08',
    skin:       '#FEA768',  // 桃色脸
    skinDk:     '#C8854A',
    skinHand:   '#FEA768',
    beard:      '#3F2A14',  // 同头发色
    eyeWhite:   '#FFFFFF',
    eyeIris:    '#5C5C8A',  // 深蓝灰瞳
    eyePupil:   '#161942',
    shirt:      '#02B5DF',  // 青蓝色衫
    shirtDk:    '#0186A8',
    shirtCuff:  '#0186A8',
    belt:       '#6B3A0A',  // 棕色腰封
    beltBuckle: '#D4A028',
    pants:      '#333B7A',  // 深蓝牛仔
    pantsDk:    '#1F2456',
    pantsMid:   '#262D61',
    shoe:       '#5A5A5A',  // 深灰鞋
    shoeTip:    '#7A7A7A',
    sword: '#dde3ea', swordEdge: '#ffffff', hilt: '#5a3a1a',
    axe: '#a8b5c4', axeEdge: '#ffffff', axeHilt: '#5a3a1a',
    bow: '#7a5a2a', bowStr: '#eee',
  },
  zombie: {
    skin: '#5da55a', skinDk: '#3f7a3f',
    eye: '#000', glow: '#aaff66',
    shirt: '#4671b0', shirtDk: '#2c4c80',
    pants: '#3a4e2a', shoe: '#222',
  },
  skeleton: {
    bone: '#e7e5d0', boneDk: '#b8b6a0',
    eye: '#000', glow: '#ff5533',
  },
  spider: {
    body: '#1f1428', bodyDk: '#0d0915',
    eye: '#ff2c2c', leg: '#0a060f',
  },
  wither: {
    bone: '#3a3a3a', boneDk: '#1a1a1a',
    eye: '#000', glow: '#ff8800',
  },
  creeper: {
    body: '#5fa84c', bodyDk: '#4a8a35', bodyDkr: '#3a6a25',
    bodyFlash: '#fff8a0',
    face: '#000',
  },
  enderman: {
    body: '#0a0a15', bodyDk: '#050508',
    eye: '#c87ef0', eyeGlow: '#e0a8ff',
  },
  witch: {
    robe: '#5a2a8a', robeDk: '#3a1a5a', robeHi: '#7a4aaa',
    skin: '#a87a5a', skinDk: '#6a4a30',
    hat: '#1a0525', hatDk: '#0a0010',
    wart: '#5a3a1a',
    eye: '#000',
    potion: '#a850ff',
  },
  magmaCube: {
    crust: '#3a0a05', glow: '#ff5a18', core: '#ffaa3a', hot: '#ffe066',
    eye: '#ffe066',
  },
  wolf: {
    fur: '#dde3e7', furDk: '#a8aeb2', furMid: '#cdd2d6',
    paw: '#1a1a1a', nose: '#1a1a1a',
    eye: '#c00000', tongue: '#d04050',
  },
  snowGolem: {
    snow: '#f8f8ff', snowDk: '#c8c8d8',
    eye: '#1a1a1a', mouth: '#1a1a1a',
    pumpkin: '#d97a18', pumpkinDk: '#a85510',
    stem: '#3a6a25',
    stick: '#5a3a1a',
  },
  zombieKing: {
    skin: '#7ac86e', skinDk: '#4b8e44',
    crown: '#ffd75a', crownDk: '#b89020',
    eye: '#000', glow: '#ffff66',
    shirt: '#7a3030', shirtDk: '#4a1818',
    pants: '#3a2e1e', shoe: '#1a1a1a',
  },
  spiderQueen: {
    body: '#3a1448', bodyDk: '#1e0a25',
    crown: '#ffd75a', crownDk: '#b89020',
    eye: '#ff5a5a', leg: '#100515',
  },
  witherKing: {
    bone: '#2a2a2a', boneDk: '#0a0a0a',
    crown: '#ffd75a', crownDk: '#b89020',
    eye: '#000', glow: '#ff3a00',
  },
  witherStorm: {
    bone: '#3a3a4a', boneDk: '#1a1a2a',
    glow: '#3aa3ff', glow2: '#ff66cc',
  },
  enderDragon: {
    body: '#15101a', bodyDk: '#070409', bodyMid: '#241830',
    wing: '#1a0e26', wingDk: '#0a0414', wingBone: '#2a1a3a',
    bone: '#cfc4b2', boneDk: '#7d7460',
    mouth: '#1a0010', tooth: '#f1eadc',
    glow: '#d666ff', glow2: '#7a3aff', eye: '#ff5cff',
  },
  shulker: {
    shell: '#9a4ac8', shellDk: '#5a2080', gap: '#1a0830',
    eye: '#000', glow: '#ff66cc',
  },
  witherSkel: {
    bone: '#2a2a2a', boneDk: '#0a0a0a',
    eye: '#000', glow: '#3aa3ff',
  },
  endermite: {
    body: '#5a2a8a', bodyDk: '#2a0a4a',
  },
  enderDragonling: {
    body: '#1a0838', bodyDk: '#0a0420', wing: '#3a1a5a', wingDk: '#1a0830',
    glow: '#c87ef0',
  },
  husk: {
    skin: '#d4b878', skinDk: '#a0884a',
    eye: '#000', glow: '#ff5555',
    cloth: '#c8a060', clothDk: '#8a6a3a',
    wrap: '#e8d8a8', wrapDk: '#b8a070',
  },
  ironGolem: {
    body: '#b8c0c8', bodyDk: '#5a6470',
    eye: '#ff3333', vine: '#3a8a3a',
    head: '#c8d0d8', headDk: '#6a7480',
    chest: '#ffd84a',
    iron: '#cdd2d0', ironDk: '#a8aeac', ironMid: '#dde3e0',
    glow: '#ff5a18',
  },
  warden: {
    body: '#0a3a5a', bodyDk: '#052030',
    glow: '#5cf0e0', glow2: '#1a8a90',
    horn: '#1a1626', rib: '#1a8a90',
    eye: '#ffffff',
  },
  mummyKing: {
    wrap: '#e8d8a8', wrapDk: '#a0884a',
    gold: '#ffd84a', goldDk: '#a07820',
    eye: '#5cf0e0', glow: '#ffaa3a',
    crown: '#ffd84a', crownGem: '#ff3366',
    cloth: '#6a2080', clothDk: '#3a1050',
  },
  jiejie: {
    // 校准自 jj.png 实采像素
    hair:       '#5c342c',  // RGB(92,52,44) 深棕发
    hairHi:     '#615543',  // RGB(97,85,67) 发高光(行3左)
    skin:       '#febc99',  // RGB(254,188,153) 桃色脸
    skinDk:     '#c89878',  // RGB(200,152,120) 阴影
    skinHand:   '#e3bb88',  // RGB(227,187,136) 手腕
    eyeWhite:   '#fcffff',  // RGB(252,255,255) 眼白高光
    iris:       '#84c2d7',  // RGB(132,194,215) 主蓝
    irisDeep:   '#63cdf4',  // RGB(99,205,244) 深蓝瞳
    eyeShine:   '#e5e4ff',  // RGB(229,228,255) 眼角白
    pupil:      '#1a1a26',
    shirt:      '#ac0000',  // RGB(172,0,0) 红卫衣
    shirtDk:    '#1d0000',  // RGB(29,0,0) 红卫衣阴影
    shirtHem:   '#200000',  // RGB(32,0,0) 下摆深红
    cuff:       '#ffffff',  // 纯白袖口
    inner:      '#fefcfd',  // RGB(254,252,253) 内衫白
    innerDk:    '#c8c8d0',  // 阴影
    belt:       '#000500',  // 黑色腰封
    pants:      '#101010',  // RGB(16,16,16) 纯黑裤
    pantsDk:    '#1a1a1a',  // RGB(26,26,26)
    pantsMid:   '#262626',  // RGB(38,38,38) 裤侧边
    shoe:       '#ff00ed',  // RGB(255,0,237) 亮品红鞋
    shoeDeep:   '#cc1e91',  // 暗品红
    shoeTip:    '#feffff',  // 鞋头白
    sword: '#dde3ea', swordEdge: '#ffffff', hilt: '#5a3a1a',
    axe: '#a8b5c4', axeEdge: '#ffffff', axeHilt: '#5a3a1a',
    bow: '#7a5a2a', bowStr: '#eee',
  },
  maiqi: {
    // 校准自 micky.png 实采像素 (绿乌龟)
    body:       '#4EAC32',  // 主绿
    bodyDk:     '#3E9826',  // 深绿阴影
    bodyHi:     '#58B63C',  // 亮绿高光
    bodyShine:  '#6ACC4A',  // 强高光
    skinDk:     '#2E831C',  // 边缘暗绿
    eye:        '#0A0A0A',  // 黑眼
    eyeShine:   '#FFFFFF',
    mouth:      '#D42828',  // 红嘴
    tongue:     '#FF5050',
    mouthDk:    '#8A1818',
    shell:      '#81740B',  // 深橄榄壳
    shellDk:    '#66620B',  // 暗壳
    shellHi:    '#A89D14',  // 亮壳
    shellDkr:   '#4A4408',
    shoe:       '#3E9826',  // 绿鞋
    pants:      '#3E9826',
    belt:       '#4A4408',
    sword: '#dde3ea', swordEdge: '#ffffff', hilt: '#5a3a1a',
    axe: '#a8b5c4', axeEdge: '#ffffff', axeHilt: '#5a3a1a',
    bow: '#7a5a2a', bowStr: '#eee',
  },
};

var CHARACTERS = [
  { key: 'steve', name: '\u53F2\u8482\u592B Steve', desc: '\u7ECF\u5178\u65B9\u5757\u4EBA\uFF0C\u5927\u80E1\u5B50\u77FF\u5DE5' },
  { key: 'jiejie', name: '\u6770\u6770', desc: '\u7EA2\u8272\u536B\u8863\u5C11\u5E74\uFF0C\u673A\u68B0\u53D1\u660E\u5BB6' },
  { key: 'maiqi', name: '\u9EA6\u742A', desc: '\u7EFF\u8272\u5C0F\u4E4C\u9F9F\uFF0C\u690D\u7269\u597D\u53CB' },
];

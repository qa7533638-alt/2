
import { EquipmentBase, MaterialMerchant, Enemy, Quality, MarketEvent, BuyerNpc, Zone, EquipmentSlot, ElementType } from './types';

export const MATERIAL_NAMES: Record<string, string> = {
  iron: '铁矿石',
  stone: '石头',
  wood: '木材',
  cloth: '布料',
  leather: '皮革',
  crystal: '水晶',
  mithril: '秘银',
  dragonScale: '龙鳞',
  dragonFang: '龙牙',
  celestialCrystal: '天界水晶',
  holyGem: '神圣宝石',
  silver: '白银',
  voidCrystal: '虚空水晶',
  herb: '药草'
};

export const MATERIAL_ICONS: Record<string, string> = {
  iron: '⛏️',
  stone: '🪨',
  wood: '🪵',
  cloth: '🧵',
  leather: '🧶',
  crystal: '💎',
  mithril: '✨',
  dragonScale: '🐉',
  dragonFang: '🦷',
  celestialCrystal: '🌌',
  holyGem: '🌟',
  silver: '🪙',
  voidCrystal: '🔮',
  herb: '🌿'
};

// --- ELEMENT SYSTEM ---
export const ELEMENT_NAMES: Record<ElementType, string> = {
    metal: '金',
    wood: '木',
    water: '水',
    fire: '火',
    earth: '土',
    wind: '风',
    electric: '电',
    light: '光',
    dark: '暗',
    none: '无'
};

export const ELEMENT_ICONS: Record<ElementType, string> = {
    metal: '🔩',
    wood: '🌿',
    water: '💧',
    fire: '🔥',
    earth: '🪨',
    wind: '💨',
    electric: '⚡',
    light: '✨',
    dark: '🌑',
    none: '⚪'
};

export const ELEMENT_COLORS: Record<ElementType, string> = {
    metal: 'text-gray-200 bg-gray-600',
    wood: 'text-green-300 bg-green-800',
    water: 'text-blue-300 bg-blue-800',
    fire: 'text-red-300 bg-red-800',
    earth: 'text-yellow-600 bg-yellow-900',
    wind: 'text-teal-200 bg-teal-800',
    electric: 'text-yellow-300 bg-purple-800',
    light: 'text-yellow-100 bg-yellow-600',
    dark: 'text-purple-300 bg-black',
    none: 'text-gray-400 bg-gray-800'
};

export const getElementMultiplier = (atk: ElementType, def: ElementType): number => {
    if (!atk || !def || atk === 'none' || def === 'none') return 1.0;
    if (atk === 'metal' && def === 'wood') return 1.2;
    if (atk === 'wood' && def === 'earth') return 1.2;
    if (atk === 'earth' && def === 'water') return 1.2;
    if (atk === 'water' && def === 'fire') return 1.2;
    if (atk === 'fire' && def === 'metal') return 1.2;
    if (atk === 'light' && def === 'dark') return 1.2;
    if (atk === 'dark' && def === 'light') return 1.2;
    return 1.0;
};

export const QUALITY_COLORS: Record<Quality, string> = {
  white: 'text-gray-200',
  green: 'text-green-400',
  blue: 'text-blue-400',
  purple: 'text-purple-400',
  orange: 'text-orange-400'
};

export const QUALITY_BG_COLORS: Record<Quality, string> = {
    white: 'bg-gray-500/20 border-gray-500/50',
    green: 'bg-green-500/20 border-green-500/50',
    blue: 'bg-blue-500/20 border-blue-500/50',
    purple: 'bg-purple-500/20 border-purple-500/50',
    orange: 'bg-orange-500/20 border-orange-500/50'
};

export const QUALITY_NAMES: Record<Quality, string> = {
  white: '普通',
  green: '优秀',
  blue: '精良',
  purple: '史诗',
  orange: '传说'
};

export const STAT_TRANSLATIONS: Record<string, string> = {
  hp: '生命',
  maxHp: '最大生命',
  mp: '法力',
  maxMp: '最大法力',
  attack: '攻击力',
  defense: '护甲',
  strength: '力量',
  stamina: '耐力',
  agility: '敏捷',
  intelligence: '智力',
  
  attackSpeed: '攻速',
  critRate: '暴击率',
  critDamage: '暴击伤害',
  magicPower: '法强',
  magicResist: '魔抗',
  manaRegen: '回蓝',
  hpRegen: '生命回复',
  omnivamp: '吸血',
  armorPen: '穿甲', 
  abilityHaste: '急速',
  dodgeRate: '闪避',
};

export const SLOT_NAMES: Record<EquipmentSlot, string> = {
    mainHand: '主手',
    offHand: '副手',
    head: '头部',
    chest: '身体',
    legs: '腿部',
    feet: '脚部',
    hands: '手部',
    necklace: '项链',
    earring: '耳环',
    ring: '戒指',
    belt: '腰带'
};

// --- EXTENDED EQUIPMENT DATABASE ---
export const EQUIPMENT_DATABASE: Record<string, EquipmentBase> = {
  // === 基础装备 (Basic/Components) - Can be bought or crafted ===
  longSword: { id: 'longSword', name: '长剑', type: 'weapon', slot: 'mainHand', quality: 'white', element: 'metal', icon: '🗡️', description: '士兵的标准武器。', basePrice: 350, baseExp: 20, requires: { iron: 3 }, stats: { attack: 10 } },
  dagger: { id: 'dagger', name: '短剑', type: 'weapon', slot: 'mainHand', quality: 'white', element: 'wind', icon: '🔪', description: '轻便，攻击速度快。', basePrice: 300, baseExp: 20, requires: { iron: 2 }, stats: { attackSpeed: 0.15 } },
  brawlersGlove: { id: 'brawlersGlove', name: '格斗手套', type: 'accessory', slot: 'hands', quality: 'white', element: 'earth', icon: '🥊', description: '增加暴击几率。', basePrice: 400, baseExp: 25, requires: { leather: 3 }, stats: { critRate: 0.08 } },
  sapphireCrystal: { id: 'sapphireCrystal', name: '蓝水晶', type: 'accessory', slot: 'necklace', quality: 'white', element: 'water', icon: '💧', description: '蕴含法力。', basePrice: 350, baseExp: 20, requires: { crystal: 1 }, stats: { mp: 250 } },
  rubyCrystal: { id: 'rubyCrystal', name: '红水晶', type: 'accessory', slot: 'necklace', quality: 'white', element: 'fire', icon: '❤️', description: '蕴含生命力。', basePrice: 400, baseExp: 20, requires: { crystal: 1 }, stats: { hp: 150 } },
  clothArmor: { id: 'clothArmor', name: '布甲', type: 'armor', slot: 'chest', quality: 'white', element: 'none', icon: '👕', description: '轻便的防护。', basePrice: 300, baseExp: 15, requires: { cloth: 3 }, stats: { defense: 15 } },
  nullMagicMantle: { id: 'nullMagicMantle', name: '抗魔斗篷', type: 'armor', slot: 'chest', quality: 'white', element: 'light', icon: '🧥', description: '抵抗魔法伤害。', basePrice: 450, baseExp: 25, requires: { cloth: 2, silver: 1 }, stats: { magicResist: 25 } },
  ampTome: { id: 'ampTome', name: '增幅典籍', type: 'weapon', slot: 'mainHand', quality: 'white', element: 'electric', icon: '📖', description: '法师入门读物。', basePrice: 435, baseExp: 25, requires: { wood: 2, leather: 1 }, stats: { magicPower: 20 } },
  
  // === 进阶基础 (Advanced Components) ===
  bfSword: { id: 'bfSword', name: '暴风之剑', type: 'weapon', slot: 'mainHand', quality: 'green', element: 'wind', icon: '⚔️', description: '攻击力大幅提升。', basePrice: 1300, baseExp: 100, requires: { iron: 5, mithril: 1 }, stats: { attack: 45 } },
  needlesslyLargeRod: { id: 'needlesslyLargeRod', name: '无用大棒', type: 'weapon', slot: 'mainHand', quality: 'green', element: 'electric', icon: '🥢', description: '实际上非常有用。', basePrice: 1250, baseExp: 100, requires: { wood: 5, celestialCrystal: 1 }, stats: { magicPower: 60 } },
  chainVest: { id: 'chainVest', name: '锁子甲', type: 'armor', slot: 'chest', quality: 'green', element: 'metal', icon: '⛓️', description: '优秀的物理防护。', basePrice: 800, baseExp: 60, requires: { iron: 6 }, stats: { defense: 40 } },
  negatronCloak: { id: 'negatronCloak', name: '负极斗篷', type: 'armor', slot: 'chest', quality: 'green', element: 'dark', icon: '🧛', description: '优秀的魔法防护。', basePrice: 900, baseExp: 70, requires: { cloth: 4, silver: 2 }, stats: { magicResist: 50 } },
  giantsBelt: { id: 'giantsBelt', name: '巨人腰带', type: 'accessory', slot: 'belt', quality: 'green', element: 'earth', icon: '🥋', description: '大幅增加生命值。', basePrice: 900, baseExp: 70, requires: { leather: 5, crystal: 2 }, stats: { hp: 350 } },

  // === 鞋子 (Boots) ===
  bootsOfSpeed: { id: 'bootsOfSpeed', name: '速度之鞋', type: 'armor', slot: 'feet', quality: 'white', element: 'wind', icon: '👢', description: '略微增加移动速度 (闪避)。', basePrice: 300, baseExp: 15, requires: { leather: 2 }, stats: { dodgeRate: 2 } },
  berserkersGreaves: { id: 'berserkersGreaves', name: '狂战士胫甲', type: 'armor', slot: 'feet', quality: 'blue', element: 'fire', icon: '👢', description: '为攻速而生。', basePrice: 1100, baseExp: 80, requires: { leather: 3, iron: 1 }, stats: { dodgeRate: 5, attackSpeed: 0.35 } },
  sorcerersShoes: { id: 'sorcerersShoes', name: '法师之靴', type: 'armor', slot: 'feet', quality: 'blue', element: 'electric', icon: '🥾', description: '增强法术穿透 (法强模拟)。', basePrice: 1100, baseExp: 80, requires: { leather: 2, cloth: 2 }, stats: { dodgeRate: 5, magicPower: 18 } }, // Using magicPower to sim pen
  platedSteelcaps: { id: 'platedSteelcaps', name: '铁板靴', type: 'armor', slot: 'feet', quality: 'blue', element: 'metal', icon: '🛡️', description: '格挡物理攻击。', basePrice: 1100, baseExp: 80, requires: { iron: 4 }, stats: { dodgeRate: 3, defense: 20 } },
  mercurysTreads: { id: 'mercurysTreads', name: '水银之靴', type: 'armor', slot: 'feet', quality: 'blue', element: 'water', icon: '👞', description: '抵抗魔法与控制。', basePrice: 1100, baseExp: 80, requires: { leather: 2, silver: 2 }, stats: { dodgeRate: 3, magicResist: 25 } },
  ionianBoots: { id: 'ionianBoots', name: '明朗之靴', type: 'armor', slot: 'feet', quality: 'blue', element: 'wood', icon: '🩰', description: '技能冷却缩减。', basePrice: 950, baseExp: 70, requires: { leather: 3, herb: 2 }, stats: { dodgeRate: 5, abilityHaste: 20 } },

  // === 传说装备 (Legendary) - BOSS DROPS / High Craft ===
  infinityEdge: { id: 'infinityEdge', name: '无尽之刃', type: 'weapon', slot: 'mainHand', quality: 'orange', element: 'metal', icon: '♾️', description: '暴击伤害大幅提升。', basePrice: 3400, baseExp: 500, requires: { mithril: 3, dragonFang: 2, iron: 10 }, stats: { attack: 70, critRate: 0.2, critDamage: 0.5 } },
  rabadonsDeathcap: { id: 'rabadonsDeathcap', name: '灭世者死亡之帽', type: 'weapon', slot: 'head', quality: 'orange', element: 'dark', icon: '🧙‍♂️', description: '法术强度极致提升。', basePrice: 3600, baseExp: 600, requires: { celestialCrystal: 3, voidCrystal: 2, cloth: 10 }, stats: { magicPower: 120 } },
  warmogsArmor: { id: 'warmogsArmor', name: '狂徒铠甲', type: 'armor', slot: 'chest', quality: 'purple', element: 'wood', icon: '💚', description: '海量的生命值与回复。', basePrice: 3000, baseExp: 400, requires: { crystal: 10, herb: 20, leather: 5 }, stats: { hp: 800, hpRegen: 5 } }, 
  thornmail: { id: 'thornmail', name: '荆棘之甲', type: 'armor', slot: 'chest', quality: 'purple', element: 'earth', icon: '🌵', description: '反弹伤害。', basePrice: 2700, baseExp: 350, requires: { iron: 10, stone: 10 }, stats: { defense: 60, hp: 350 } },
  nashorsTooth: { id: 'nashorsTooth', name: '纳什之牙', type: 'weapon', slot: 'mainHand', quality: 'purple', element: 'wind', icon: '🦷', description: '攻速与法强的结合。', basePrice: 3000, baseExp: 400, requires: { dragonFang: 2, wood: 5 }, stats: { magicPower: 100, attackSpeed: 0.5 } },
  blackCleaver: { id: 'blackCleaver', name: '黑色切割者', type: 'weapon', slot: 'mainHand', quality: 'purple', element: 'metal', icon: '🪓', description: '削弱护甲。', basePrice: 3100, baseExp: 400, requires: { iron: 10, wood: 5 }, stats: { attack: 45, hp: 350, armorPen: 25, abilityHaste: 25 } },
  spiritVisage: { id: 'spiritVisage', name: '振奋盔甲', type: 'armor', slot: 'chest', quality: 'purple', element: 'water', icon: '👻', description: '提升治疗效果与魔抗。', basePrice: 2900, baseExp: 380, requires: { silver: 5, crystal: 5 }, stats: { hp: 450, magicResist: 40, abilityHaste: 10 } },
  botrk: { id: 'botrk', name: '破败王者之刃', type: 'weapon', slot: 'mainHand', quality: 'purple', element: 'dark', icon: '🗡️', description: '攻击附带当前生命值伤害。', basePrice: 3300, baseExp: 450, requires: { mithril: 2, leather: 5 }, stats: { attack: 40, attackSpeed: 0.25, omnivamp: 0.1 } },

  // === 神话装备 (Mythic) - BOSS DROPS ONLY (Very Rare) ===
  krakenSlayer: { id: 'krakenSlayer', name: '海妖杀手', type: 'weapon', slot: 'mainHand', quality: 'orange', element: 'electric', icon: '🦑', description: '第三次攻击造成真实伤害。', basePrice: 5000, baseExp: 1000, requires: {}, stats: { attack: 65, attackSpeed: 0.25, critRate: 0.2, armorPen: 10 } },
  galeforce: { id: 'galeforce', name: '狂风之力', type: 'weapon', slot: 'mainHand', quality: 'orange', element: 'wind', icon: '💨', description: '主动冲刺并斩杀。', basePrice: 5000, baseExp: 1000, requires: {}, stats: { attack: 60, attackSpeed: 0.20, critRate: 0.2, dodgeRate: 10 } },
  ludensTempest: { id: 'ludensTempest', name: '卢登的激荡', type: 'weapon', slot: 'mainHand', quality: 'orange', element: 'electric', icon: '⚡', description: '技能造成溅射伤害。', basePrice: 5000, baseExp: 1000, requires: {}, stats: { magicPower: 80, mp: 600, abilityHaste: 20 } },
  liandrysAnguish: { id: 'liandrysAnguish', name: '兰德里的苦楚', type: 'weapon', slot: 'mainHand', quality: 'orange', element: 'fire', icon: '👺', description: '技能造成百分比燃烧伤害。', basePrice: 5000, baseExp: 1000, requires: {}, stats: { magicPower: 80, mp: 600, abilityHaste: 20 } },
  sunfireAegis: { id: 'sunfireAegis', name: '日炎圣盾', type: 'armor', slot: 'chest', quality: 'orange', element: 'fire', icon: '☀️', description: '持续灼烧周围敌人。', basePrice: 5000, baseExp: 1000, requires: {}, stats: { hp: 500, defense: 50, magicResist: 50, abilityHaste: 15 } },
  divineSunderer: { id: 'divineSunderer', name: '神圣分离者', type: 'weapon', slot: 'mainHand', quality: 'orange', element: 'light', icon: '⛏️', description: '咒刃攻击回复生命。', basePrice: 5000, baseExp: 1000, requires: {}, stats: { attack: 40, hp: 400, abilityHaste: 20, armorPen: 15, omnivamp: 0.05 } },

  // === 消耗品 (Consumables) ===
  healthPotion: { id: 'healthPotion', name: '生命药水', type: 'consumable', slot: 'mainHand', quality: 'white', element: 'none', icon: '🍷', description: '回复 150 点生命值。', basePrice: 50, baseExp: 5, requires: { herb: 2 }, stats: { hp: 150 } },
  manaPotion: { id: 'manaPotion', name: '法力药水', type: 'consumable', slot: 'mainHand', quality: 'white', element: 'none', icon: '🧪', description: '回复 100 点法力值。', basePrice: 50, baseExp: 5, requires: { herb: 1, crystal: 1 }, stats: { mp: 100 } },
  corruptingPotion: { id: 'corruptingPotion', name: '腐败药水', type: 'consumable', slot: 'mainHand', quality: 'green', element: 'dark', icon: '🏺', description: '回复 200 HP/MP，攻击附带腐蚀。', basePrice: 150, baseExp: 10, requires: { herb: 5, voidCrystal: 1 }, stats: { hp: 200, mp: 200, attack: 5 } },
  elixirOfIron: { id: 'elixirOfIron', name: '钢铁合剂', type: 'consumable', slot: 'mainHand', quality: 'blue', element: 'metal', icon: '🍶', description: '增加生命与韧性 (防御)。', basePrice: 500, baseExp: 20, requires: { iron: 5, herb: 5 }, stats: { hp: 300, defense: 20, magicResist: 20 } },
  elixirOfSorcery: { id: 'elixirOfSorcery', name: '巫术合剂', type: 'consumable', slot: 'mainHand', quality: 'blue', element: 'electric', icon: '⚗️', description: '增加法强与回蓝。', basePrice: 500, baseExp: 20, requires: { crystal: 5, herb: 5 }, stats: { magicPower: 50, manaRegen: 5 } },
  elixirOfWrath: { id: 'elixirOfWrath', name: '愤怒合剂', type: 'consumable', slot: 'mainHand', quality: 'blue', element: 'fire', icon: '🩸', description: '增加攻击与吸血。', basePrice: 500, baseExp: 20, requires: { dragonFang: 1, herb: 5 }, stats: { attack: 30, omnivamp: 0.15 } },
};

export const MERCHANTS: Record<string, MaterialMerchant> = {
  minerTom: {
    id: 'minerTom',
    name: '矿工汤姆',
    avatar: '⛏️',
    description: '出售矿石与基础武器。',
    materials: ['iron', 'stone', 'mithril', 'silver'],
    equipment: ['longSword', 'dagger', 'chainVest', 'brawlersGlove'],
    basePrices: {
      iron: { min: 10, max: 20 },
      stone: { min: 5, max: 15 },
      mithril: { min: 50, max: 80 },
      silver: { min: 20, max: 35 }
    },
    defaultStock: {
        iron: { min: 5, max: 15 },
        stone: { min: 10, max: 20 },
        mithril: { min: 1, max: 3 },
        silver: { min: 2, max: 5 }
    }
  },
  woodcutterBill: {
    id: 'woodcutterBill',
    name: '伐木工比尔',
    avatar: '🌲',
    description: '出售木材、药草与防具。',
    materials: ['wood', 'cloth', 'leather', 'herb', 'crystal'],
    equipment: ['clothArmor', 'bootsOfSpeed', 'sapphireCrystal', 'rubyCrystal'],
    basePrices: {
      wood: { min: 8, max: 18 },
      cloth: { min: 12, max: 25 },
      leather: { min: 15, max: 30 },
      herb: { min: 5, max: 12 },
      crystal: { min: 30, max: 60 }
    },
    defaultStock: {
        wood: { min: 10, max: 25 },
        cloth: { min: 5, max: 15 },
        leather: { min: 3, max: 10 },
        herb: { min: 10, max: 30 },
        crystal: { min: 0, max: 2 }
    }
  }
};

export const BUYER_NPCS: Record<string, BuyerNpc> = {
    royalGuard: {
        id: 'royalGuard',
        name: '皇家卫兵队长',
        avatar: '🛡️',
        description: '为城堡守卫采购制式装备。',
        preferredTypes: ['weapon', 'armor']
    },
    merchantGuild: {
        id: 'merchantGuild',
        name: '商会代表',
        avatar: '💰',
        description: '采购各种商品转卖到远方。',
        preferredTypes: ['accessory', 'armor']
    },
    adventurer: {
        id: 'adventurer',
        name: '新手冒险家',
        avatar: '🗡️',
        description: '急需像样的武器去探险。',
        preferredTypes: ['weapon']
    },
    alchemist: {
        id: 'alchemist',
        name: '宫廷炼金术士',
        avatar: '⚗️',
        description: '寻找稀有的药剂实验。',
        preferredTypes: ['consumable']
    }
};

export const MARKET_EVENTS: MarketEvent[] = [
    {
        id: 'normal',
        title: '风平浪静',
        description: '市场行情稳定，没有特别的消息。',
        priceModifiers: {}
    },
    {
        id: 'war_rumors',
        title: '边境战事',
        description: '边境传来战争的流言，铁矿和武器材料需求激增！',
        priceModifiers: { iron: 1.5, mithril: 1.4, leather: 1.2 }
    },
    {
        id: 'bumper_harvest',
        title: '丰收季节',
        description: '今年是个好年头，自然资源产量过剩。',
        priceModifiers: { wood: 0.7, cloth: 0.7, leather: 0.8, herb: 0.6 }
    },
    {
        id: 'mine_collapse',
        title: '矿山塌方',
        description: '主要的矿脉发生了塌方事故，矿石价格暴涨。',
        priceModifiers: { iron: 1.8, stone: 1.6, silver: 1.5 }
    },
    {
        id: 'trade_route_open',
        title: '商路畅通',
        description: '新的贸易路线开通了，进口货物变得更便宜。',
        priceModifiers: { crystal: 0.6, mithril: 0.8, silver: 0.8 }
    },
    {
        id: 'plague_scare',
        title: '瘟疫恐慌',
        description: '流感肆虐，药草的需求量急剧上升。',
        priceModifiers: { herb: 2.0, crystal: 1.3 }
    },
    {
        id: 'monster_surge',
        title: '魔物躁动',
        description: '野外魔物变得活跃，冒险者对装备的需求增加，但原材料运输困难。',
        priceModifiers: { iron: 1.2, wood: 1.2, cloth: 1.2 }
    }
];

export const ENEMIES: Enemy[] = [
  // Normal Enemies - Scaled Up for new items
  { 
      id: 'slime', name: '史莱姆', level: 1, hp: 50, maxHp: 50, attack: 8, defense: 2, magicResist: 0, element: 'water', expReward: 15, goldReward: 5, description: '虚弱且缓慢。',
      drops: [{ material: 'stone', chance: 0.3, min: 1, max: 2 }, { material: 'herb', chance: 0.4, min: 1, max: 2 }]
  },
  { 
      id: 'rat', name: '巨鼠', level: 3, hp: 80, maxHp: 80, attack: 12, defense: 5, magicResist: 0, element: 'earth', expReward: 20, goldReward: 8, description: '肮脏的啮齿动物。',
      drops: [{ material: 'leather', chance: 0.4, min: 1, max: 1 }, { material: 'herb', chance: 0.2, min: 1, max: 1 }]
  },
  { 
      id: 'bat', name: '吸血蝠', level: 8, hp: 120, maxHp: 120, attack: 18, defense: 5, magicResist: 0, element: 'wind', expReward: 35, goldReward: 12, description: '很难击中。',
      drops: []
  },
  { 
      id: 'goblin', name: '哥布林', level: 10, hp: 180, maxHp: 180, attack: 25, defense: 10, magicResist: 5, element: 'wood', expReward: 50, goldReward: 20, description: '鬼鬼祟祟的小偷。',
      drops: [{ material: 'cloth', chance: 0.3, min: 1, max: 2 }, { material: 'iron', chance: 0.2, min: 1, max: 1 }]
  },
  { 
      id: 'wolf', name: '恐狼', level: 15, hp: 250, maxHp: 250, attack: 35, defense: 15, magicResist: 10, element: 'wind', expReward: 80, goldReward: 25, description: '迅捷而凶猛。',
      drops: [{ material: 'leather', chance: 0.6, min: 1, max: 3 }, { material: 'dragonFang', chance: 0.05, min: 1, max: 1 }]
  },
  { 
      id: 'skeleton', name: '骷髅兵', level: 20, hp: 400, maxHp: 400, attack: 45, defense: 30, magicResist: 15, element: 'dark', expReward: 120, goldReward: 40, description: '不死族的战士。',
      drops: [{ material: 'iron', chance: 0.5, min: 1, max: 3 }, { material: 'silver', chance: 0.1, min: 1, max: 1 }]
  },
  {
      id: 'golem', name: '石头人', level: 30, hp: 800, maxHp: 800, attack: 70, defense: 80, magicResist: 30, element: 'earth', expReward: 300, goldReward: 100, description: '坚硬无比的岩石怪物。',
      drops: [{ material: 'stone', chance: 1.0, min: 3, max: 5 }, { material: 'crystal', chance: 0.4, min: 1, max: 2 }]
  },
  {
      id: 'orc', name: '兽人狂战士', level: 35, hp: 1000, maxHp: 1000, attack: 90, defense: 40, magicResist: 20, element: 'metal', expReward: 450, goldReward: 150, description: '充满愤怒的野蛮战士。',
      drops: [{ material: 'iron', chance: 0.6, min: 2, max: 4 }, { material: 'mithril', chance: 0.2, min: 1, max: 1 }]
  },
  {
      id: 'wraith', name: '冰霜幽灵', level: 40, hp: 900, maxHp: 900, attack: 120, defense: 20, magicResist: 100, element: 'water', expReward: 600, goldReward: 180, description: '冰冷刺骨的怨灵。',
      drops: [{ material: 'crystal', chance: 0.5, min: 2, max: 4 }, { material: 'celestialCrystal', chance: 0.1, min: 1, max: 1 }]
  },
  {
      id: 'ghost_captain', name: '幽灵船长', level: 45, hp: 1800, maxHp: 1800, attack: 150, defense: 80, magicResist: 60, element: 'dark', expReward: 1000, goldReward: 300, description: '即使死亡也守护着宝藏。',
      drops: [{ material: 'silver', chance: 0.7, min: 2, max: 5 }, { material: 'holyGem', chance: 0.2, min: 1, max: 1 }]
  },
  {
      id: 'dragon', name: '红龙', level: 50, hp: 4000, maxHp: 4000, attack: 250, defense: 150, magicResist: 150, element: 'fire', expReward: 2500, goldReward: 1000, description: '传说中的生物。',
      drops: [{ material: 'dragonScale', chance: 1.0, min: 1, max: 2 }, { material: 'dragonFang', chance: 0.8, min: 1, max: 2 }]
  },
  {
      id: 'void_walker', name: '虚空行者', level: 55, hp: 3500, maxHp: 3500, attack: 300, defense: 100, magicResist: 200, element: 'dark', expReward: 3500, goldReward: 1200, description: '来自世界之外的恐怖。',
      drops: [{ material: 'voidCrystal', chance: 0.5, min: 1, max: 3 }]
  },
  {
      id: 'demon_lord', name: '恶魔领主', level: 60, hp: 6000, maxHp: 6000, attack: 450, defense: 200, magicResist: 250, element: 'dark', expReward: 5000, goldReward: 2000, description: '深渊的统治者。',
      drops: [{ material: 'voidCrystal', chance: 0.8, min: 2, max: 5 }, { material: 'mithril', chance: 0.8, min: 5, max: 10 }]
  },

  // BOSS ENEMIES - Stats Doubled/Tripled for new power curve, Drop Tables Updated
  {
      id: 'boss_king_slime', name: '史莱姆王', level: 5, isBoss: true, element: 'water',
      hp: 600, maxHp: 600, attack: 25, defense: 10, magicResist: 10, expReward: 200, goldReward: 100, 
      description: '所有史莱姆的统治者。',
      drops: [{ material: 'crystal', chance: 1.0, min: 1, max: 2 }],
      equipmentDrops: [{ equipmentId: 'sapphireCrystal', chance: 0.2 }, { equipmentId: 'bootsOfSpeed', chance: 0.1 }],
      skills: [
          { name: '泰山压顶', damageMultiplier: 1.5, description: '高高跃起并重重砸下！', triggerChance: 0.3 },
          { name: '粘液喷射', damageMultiplier: 1.2, description: '喷射出腐蚀性的粘液。', triggerChance: 0.4 }
      ]
  },
  {
      id: 'boss_goblin_king', name: '哥布林酋长', level: 15, isBoss: true, element: 'wood',
      hp: 1500, maxHp: 1500, attack: 60, defense: 30, magicResist: 20, expReward: 500, goldReward: 250, 
      description: '装备精良且极其贪婪。',
      drops: [{ material: 'iron', chance: 1.0, min: 5, max: 10 }],
      equipmentDrops: [{ equipmentId: 'longSword', chance: 0.15 }, { equipmentId: 'berserkersGreaves', chance: 0.05 }],
      skills: [
          { name: '野蛮打击', damageMultiplier: 1.8, description: '用巨大的狼牙棒猛击！', triggerChance: 0.25 },
          { name: '号令', damageMultiplier: 0, description: '大声咆哮，提升了自己的士气（虽然没有实际效果）。', triggerChance: 0.1 }
      ]
  },
  {
      id: 'boss_lich', name: '巫妖', level: 25, isBoss: true, element: 'dark',
      hp: 3000, maxHp: 3000, attack: 120, defense: 20, magicResist: 100, expReward: 1000, goldReward: 500, 
      description: '掌握着死亡魔法的远古法师。',
      drops: [{ material: 'voidCrystal', chance: 0.5, min: 1, max: 1 }],
      equipmentDrops: [{ equipmentId: 'needlesslyLargeRod', chance: 0.1 }, { equipmentId: 'sorcerersShoes', chance: 0.1 }],
      skills: [
          { name: '死亡凋零', damageMultiplier: 2.0, description: '释放出吞噬生命的黑雾。', triggerChance: 0.3 },
          { name: '寒冰箭', damageMultiplier: 1.2, description: '射出一支冰冷的魔法箭矢。', triggerChance: 0.5 }
      ]
  },
  {
      id: 'boss_titan', name: '山岭巨人', level: 35, isBoss: true, element: 'earth',
      hp: 6000, maxHp: 6000, attack: 180, defense: 150, magicResist: 80, expReward: 2000, goldReward: 800, 
      description: '由整座山峰苏醒而成的巨人。',
      drops: [{ material: 'mithril', chance: 1.0, min: 2, max: 4 }],
      equipmentDrops: [{ equipmentId: 'giantsBelt', chance: 0.2 }, { equipmentId: 'warmogsArmor', chance: 0.03 }, { equipmentId: 'thornmail', chance: 0.03 }],
      skills: [
          { name: '地震', damageMultiplier: 1.5, description: '猛击地面，引发强烈的地震。', triggerChance: 0.3 },
          { name: '投掷巨石', damageMultiplier: 1.2, description: '扔出一块巨大的岩石。', triggerChance: 0.4 }
      ]
  },
  {
      id: 'boss_balrog', name: '炎魔', level: 45, isBoss: true, element: 'fire',
      hp: 10000, maxHp: 10000, attack: 300, defense: 80, magicResist: 120, expReward: 3500, goldReward: 1200, 
      description: '全身燃烧着地狱之火。',
      drops: [{ material: 'dragonFang', chance: 1.0, min: 2, max: 4 }],
      equipmentDrops: [{ equipmentId: 'sunfireAegis', chance: 0.03 }, { equipmentId: 'liandrysAnguish', chance: 0.03 }],
      skills: [
          { name: '烈焰风暴', damageMultiplier: 1.8, description: '召唤毁灭性的火焰风暴。', triggerChance: 0.3 },
          { name: '斩首剑', damageMultiplier: 2.5, description: '挥舞巨大的火焰剑进行致命一击。', triggerChance: 0.1 }
      ]
  },
  {
      id: 'boss_frost_wyrm', name: '冰霜巨龙', level: 55, isBoss: true, element: 'water',
      hp: 15000, maxHp: 15000, attack: 400, defense: 150, magicResist: 200, expReward: 6000, goldReward: 2000, 
      description: '复活的巨龙，吐息能冻结灵魂。',
      drops: [{ material: 'dragonScale', chance: 1.0, min: 3, max: 5 }],
      equipmentDrops: [{ equipmentId: 'infinityEdge', chance: 0.03 }, { equipmentId: 'blackCleaver', chance: 0.03 }, { equipmentId: 'galeforce', chance: 0.03 }],
      skills: [
          { name: '冰霜吐息', damageMultiplier: 2.2, description: '喷吐出绝对零度的寒气。', triggerChance: 0.25 },
          { name: '尾击', damageMultiplier: 1.3, description: '用巨大的尾巴横扫。', triggerChance: 0.4 }
      ]
  },
  {
      id: 'boss_void_god', name: '虚空之主', level: 65, isBoss: true, element: 'dark',
      hp: 35000, maxHp: 35000, attack: 800, defense: 300, magicResist: 400, expReward: 10000, goldReward: 5000, 
      description: '吞噬一切存在的终极黑暗。',
      drops: [{ material: 'voidCrystal', chance: 1.0, min: 5, max: 10 }, { material: 'celestialCrystal', chance: 1.0, min: 5, max: 10 }],
      equipmentDrops: [{ equipmentId: 'rabadonsDeathcap', chance: 0.05 }, { equipmentId: 'krakenSlayer', chance: 0.05 }, { equipmentId: 'ludensTempest', chance: 0.05 }, { equipmentId: 'divineSunderer', chance: 0.05 }],
      skills: [
          { name: '现实崩塌', damageMultiplier: 3.0, description: '粉碎周围的空间与现实。', triggerChance: 0.15 },
          { name: '虚空凝视', damageMultiplier: 1.5, description: '来自深渊的注视，让人精神崩溃。', triggerChance: 0.5 }
      ]
  }
];

export const ZONES: Zone[] = [
    {
        id: 'green_plains',
        name: '翠绿平原',
        minLevel: 1,
        description: '新手冒险者的试炼之地，生活着一些弱小的生物。',
        icon: '🌿',
        enemyIds: ['slime', 'rat'],
        bossId: 'boss_king_slime',
        dropRateMultiplier: 1.0
    },
    {
        id: 'dark_forest',
        name: '幽暗森林',
        minLevel: 8,
        description: '茂密的丛林遮蔽了阳光，危机四伏。',
        icon: '🌲',
        enemyIds: ['bat', 'goblin', 'wolf'],
        bossId: 'boss_goblin_king',
        dropRateMultiplier: 1.1
    },
    {
        id: 'cursed_graveyard',
        name: '诅咒墓地',
        minLevel: 20,
        description: '亡者安息之地，如今却充满了不死的怪物。',
        icon: '🪦',
        enemyIds: ['skeleton'],
        bossId: 'boss_lich',
        dropRateMultiplier: 1.2
    },
    {
        id: 'rocky_mountains',
        name: '岩石山脉',
        minLevel: 30,
        description: '陡峭的山峰，居住着坚硬的元素生物和蛮族。',
        icon: '⛰️',
        enemyIds: ['golem', 'orc'],
        bossId: 'boss_titan',
        dropRateMultiplier: 1.3
    },
    {
        id: 'frozen_wasteland',
        name: '冰封废土',
        minLevel: 40,
        description: '极寒之地，只有最强大的生物才能生存。',
        icon: '❄️',
        enemyIds: ['wraith', 'ghost_captain'],
        bossId: 'boss_frost_wyrm',
        dropRateMultiplier: 1.4
    },
    {
        id: 'volcanic_cavern',
        name: '火山熔洞',
        minLevel: 45,
        description: '充满了岩浆和烈焰的地下洞穴。',
        icon: '🌋',
        enemyIds: ['dragon'],
        bossId: 'boss_balrog',
        dropRateMultiplier: 1.5
    },
    {
        id: 'abyssal_void',
        name: '深渊虚空',
        minLevel: 55,
        description: '连接异世界的裂隙，充满混沌与黑暗。',
        icon: '🌌',
        enemyIds: ['void_walker', 'demon_lord'],
        bossId: 'boss_void_god',
        dropRateMultiplier: 2.0
    }
];
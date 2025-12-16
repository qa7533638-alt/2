export type Quality = 'white' | 'green' | 'blue' | 'purple' | 'orange';

export type EquipmentType = 'weapon' | 'armor' | 'accessory' | 'consumable';

export type EquipmentSlot = 'mainHand' | 'offHand' | 'head' | 'chest' | 'legs' | 'feet' | 'hands' | 'necklace' | 'earring' | 'ring' | 'belt';

export type MaterialType = 'iron' | 'stone' | 'wood' | 'cloth' | 'leather' | 'crystal' | 'mithril' | 'dragonScale' | 'dragonFang' | 'celestialCrystal' | 'holyGem' | 'silver' | 'voidCrystal' | 'herb';

export type ElementType = 'metal' | 'wood' | 'water' | 'fire' | 'earth' | 'wind' | 'electric' | 'light' | 'dark' | 'none';

export interface Stats {
  hp?: number;
  maxHp?: number;
  mp?: number;
  maxMp?: number;
  attack?: number;
  defense?: number;
  strength?: number;
  stamina?: number;
  agility?: number;
  intelligence?: number;
  
  // New Attributes
  attackSpeed?: number;      // Initial: 1
  critRate?: number;         // Initial: 0 (0-1)
  critDamage?: number;       // Initial: 0 (Add to base 200%)
  magicPower?: number;       // Initial: 5 (Int * 3)
  magicResist?: number;      // Initial: 0
  manaRegen?: number;        // Initial: 1/s
  hpRegen?: number;          // Initial: 0/s
  omnivamp?: number;         // Initial: 0 (0-1)
  armorPen?: number;         // Initial: 0
  abilityHaste?: number;     // Initial: 0
  
  defenseRating?: number;    // Legacy, kept for compatibility if needed
  dodgeRate?: number;
}

export interface EquipmentBase {
  id: string; // blueprint id
  name: string;
  type: EquipmentType; // For crafting categorization
  slot: EquipmentSlot; // For equipping logic
  quality: Quality;
  element?: ElementType; // New Element field
  icon: string;
  description: string;
  basePrice: number;
  baseExp: number;
  requires: Partial<Record<MaterialType, number>>;
  stats: Stats;
}

export interface CraftedItem extends EquipmentBase {
  uniqueId: string; // instance id
  createdAt: number;
  materialCost: number;
}

export interface MaterialMerchant {
  id: string;
  name: string;
  avatar: string;
  description: string;
  materials: MaterialType[];
  basePrices: Record<string, { min: number; max: number }>;
  defaultStock: Record<string, { min: number; max: number }>; // Daily stock limits
  // Merchants can now sell equipment (Basic items)
  equipment?: string[]; 
}

export interface GameOrder {
  id: string;
  npc: {
    name: string;
    avatar: string;
    type: string;
  };
  equipmentId: string; // Refers to blueprint ID
  requiredQuality: Quality;
  price: number;
  exp: number;
  message: string;
  expiresAt: number;
}

export interface Drop {
  material: MaterialType;
  chance: number; // 0-1
  min: number;
  max: number;
}

export interface EquipmentDrop {
    equipmentId: string;
    chance: number; // 0-1 (e.g., 0.05 for 5%)
}

export interface EnemySkill {
    name: string;
    damageMultiplier: number;
    description: string;
    triggerChance: number; // 0.1 - 1.0
}

export interface Enemy {
  id: string;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  magicResist?: number; // Added magic resist for enemies
  element?: ElementType; // New Element field
  expReward: number;
  goldReward: number;
  description: string;
  drops: Drop[];
  equipmentDrops?: EquipmentDrop[]; // New: Bosses can drop full items
  isBoss?: boolean;
  skills?: EnemySkill[];
}

export interface Zone {
  id: string;
  name: string;
  minLevel: number;
  description: string;
  icon: string;
  enemyIds: string[]; // IDs of enemies found here
  bossId?: string; // ID of the zone boss
  dropRateMultiplier: number; // Higher zones might have better drop rates
}

export interface MarketTrend {
    [key: string]: number;
}

export interface MarketEvent {
    id: string;
    title: string;
    description: string;
    priceModifiers: Partial<Record<MaterialType, number>>;
}

export interface BuyerNpc {
    id: string;
    name: string;
    avatar: string;
    description: string;
    preferredTypes: EquipmentType[]; 
}

export interface BuyerOffer {
    id: string;
    buyerId: string;
    wantedType: EquipmentType | 'any'; 
    wantedSpecificId?: string;
    priceMultiplier: number;
    quantityNeeded: number;
    currentQuantity: number;
    description: string;
}

export interface LootResult {
    gold: number;
    exp: number;
    materials: Partial<Record<MaterialType, number>>;
    items: CraftedItem[]; // New: Loot can include items
}

// Global Combat State Management
export interface CombatState {
    isActive: boolean;
    zoneId: string | null;
    currentEnemy: Enemy | null;
    enemyHp: number;
    playerHp: number;
    playerMp: number;
    logs: string[];
    isRespawning: boolean; // waiting for next enemy
    isBossFight: boolean;  // if true, combat stops after win
    battleBuffs: Stats;    // Temporary buffs from potions
    turnProcessing: boolean; // Visual cooldown state
    accumulatedLoot: LootResult; // Loot session
}
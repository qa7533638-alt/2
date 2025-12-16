import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { PlayerPanel } from './components/PlayerPanel';
import { CraftingView } from './components/CraftingView';
import { MarketView } from './components/MarketView';
import { InventoryView } from './components/InventoryView';
import { OrdersView } from './components/OrdersView';
import { BattleView } from './components/BattleView';
import { CompendiumView } from './components/CompendiumView';
import { EQUIPMENT_DATABASE, MERCHANTS, ENEMIES, ZONES, QUALITY_NAMES, MARKET_EVENTS, BUYER_NPCS, MATERIAL_NAMES, getElementMultiplier, STAT_TRANSLATIONS } from './constants';
import { MaterialType, Stats, CraftedItem, EquipmentBase, GameOrder, MarketTrend, Quality, Enemy, MarketEvent, BuyerOffer, LootResult, EquipmentSlot, CombatState, ElementType } from './types';

// Initial Base Stats (Before attributes)
const BASE_STATS_CONFIG: Stats = {
  hp: 100, maxHp: 100,
  mp: 50, maxMp: 50,
  attack: 5, defense: 0,
  attackSpeed: 1,
  critRate: 0,
  critDamage: 0,
  magicPower: 5,
  magicResist: 0,
  manaRegen: 1,
  hpRegen: 0,
  omnivamp: 0,
  armorPen: 0,
  abilityHaste: 0
};

const INITIAL_MATERIALS: Partial<Record<MaterialType, number>> = {
  wood: 10, iron: 5, cloth: 5, stone: 5, herb: 5
};

const MAX_LEVEL = 60;
const SAVE_KEY = 'LEGENDARY_SMITH_SAVE_DATA_V1';

const getNextLevelExp = (level: number) => {
    if (level >= MAX_LEVEL) return Infinity;
    let req = 100;
    for (let i = 1; i < level; i++) {
        let multiplier = 1.5;
        if (i >= 30) multiplier = 1.8;
        else if (i >= 11) multiplier = 1.6;
        req = Math.floor(req * multiplier);
    }
    return req;
};

// Load Save Data Helper
const loadSaveData = () => {
    try {
        const data = localStorage.getItem(SAVE_KEY);
        return data ? JSON.parse(data) : null;
    } catch(e) {
        console.error("Failed to load save data", e);
        return null;
    }
};

const saved = loadSaveData();

const App = () => {
  // Game State - Initialize with Saved Data or Defaults
  const [day, setDay] = useState(saved?.day ?? 1);
  const [gold, setGold] = useState(saved?.gold ?? 100);
  const [level, setLevel] = useState(saved?.level ?? 1);
  const [exp, setExp] = useState(saved?.exp ?? 0);
  const [deathCount, setDeathCount] = useState(saved?.deathCount ?? 0);
  const [materials, setMaterials] = useState<Partial<Record<MaterialType, number>>>(saved?.materials ?? INITIAL_MATERIALS);
  const [inventory, setInventory] = useState<CraftedItem[]>(saved?.inventory ?? []);
  const [equipped, setEquipped] = useState<Partial<Record<EquipmentSlot, CraftedItem>>>(saved?.equipped ?? {});
  const [orders, setOrders] = useState<GameOrder[]>(saved?.orders ?? []);
  const [marketPrices, setMarketPrices] = useState<MarketTrend>(saved?.marketPrices ?? {});
  
  const [statPoints, setStatPoints] = useState(saved?.statPoints ?? 0);
  const [baseAttributes, setBaseAttributes] = useState(saved?.baseAttributes ?? {
      strength: 5,
      agility: 5,
      intelligence: 5,
      stamina: 5
  });
  
  const [discoveredItems, setDiscoveredItems] = useState<string[]>(saved?.discoveredItems ?? []);
  const [explorationProgress, setExplorationProgress] = useState<Record<string, number>>(saved?.explorationProgress ?? {});
  
  const [currentEvent, setCurrentEvent] = useState<MarketEvent>(saved?.currentEvent ?? MARKET_EVENTS[0]);
  const [buyerOffers, setBuyerOffers] = useState<BuyerOffer[]>(saved?.buyerOffers ?? []);
  const [merchantStocks, setMerchantStocks] = useState<Record<string, Record<string, number>>>(saved?.merchantStocks ?? {});

  const [currentView, setCurrentView] = useState<'craft' | 'market' | 'inventory' | 'orders' | 'battle' | 'compendium'>('battle');
  const [notification, setNotification] = useState<{msg: string, type: 'success'|'error'}|null>(null);
  const [isPlayerPanelOpen, setIsPlayerPanelOpen] = useState(false);

  // Use a ref to track if we just loaded a save, to prevent regenerating market data on first render
  const isLoadedGame = useRef(!!saved);

  // --- COMBAT STATE ---
  const [combatState, setCombatState] = useState<CombatState>({
      isActive: false,
      zoneId: null,
      currentEnemy: null,
      enemyHp: 0,
      playerHp: 0,
      playerMp: 0,
      logs: [],
      isRespawning: false,
      isBossFight: false,
      battleBuffs: {},
      turnProcessing: false,
      accumulatedLoot: { gold: 0, exp: 0, materials: {}, items: [] }
  });

  // Computed Stats
  const playerStats = React.useMemo(() => {
    const base = { ...BASE_STATS_CONFIG };
    const levelScaling = Math.max(0, level - 1);
    
    base.maxHp = (base.maxHp || 100) + (levelScaling * 20);
    base.maxMp = (base.maxMp || 50) + (levelScaling * 5);
    base.attack = (base.attack || 0) + (levelScaling * 2);
    base.defense = (base.defense || 0) + Math.floor(levelScaling * 0.5);
    base.magicPower = (base.magicPower || 0) + (levelScaling * 1);

    base.attack += Math.floor(baseAttributes.strength * 1.5);
    base.critRate = (base.critRate || 0) + (baseAttributes.agility * 0.002);
    base.dodgeRate = (base.dodgeRate || 0) + (baseAttributes.agility * 0.2);
    base.maxMp += baseAttributes.intelligence * 3;
    base.magicPower += baseAttributes.intelligence * 3; 
    base.maxHp += baseAttributes.stamina * 10;
    base.defense += Math.floor(baseAttributes.stamina * 0.5);

    Object.values(equipped).forEach((entry) => {
      const item = entry as CraftedItem;
      if (!item) return;
      if (item.stats.attack) base.attack = (base.attack || 0) + item.stats.attack;
      if (item.stats.defense) base.defense = (base.defense || 0) + item.stats.defense;
      if (item.stats.hp) base.maxHp = (base.maxHp || 100) + item.stats.hp;
      if (item.stats.mp) base.maxMp = (base.maxMp || 50) + item.stats.mp;
      if (item.stats.strength) base.attack = (base.attack || 0) + Math.floor(item.stats.strength * 1.5);
      
      if (item.stats.agility) {
          base.critRate = (base.critRate || 0) + (item.stats.agility * 0.002);
          base.dodgeRate = (base.dodgeRate || 0) + (item.stats.agility * 0.2);
      }
      if (item.stats.intelligence) {
          base.maxMp = (base.maxMp || 50) + item.stats.intelligence * 3;
          base.magicPower = (base.magicPower || 0) + item.stats.intelligence * 3;
      }
      if (item.stats.stamina) {
          base.maxHp = (base.maxHp || 100) + item.stats.stamina * 10;
          base.defense = (base.defense || 0) + Math.floor(item.stats.stamina * 0.5);
      }

      if (item.stats.attackSpeed) base.attackSpeed = (base.attackSpeed || 1) + item.stats.attackSpeed;
      if (item.stats.critRate) base.critRate = (base.critRate || 0) + item.stats.critRate;
      if (item.stats.critDamage) base.critDamage = (base.critDamage || 0) + item.stats.critDamage;
      if (item.stats.magicPower) base.magicPower = (base.magicPower || 0) + item.stats.magicPower;
      if (item.stats.magicResist) base.magicResist = (base.magicResist || 0) + item.stats.magicResist;
      if (item.stats.manaRegen) base.manaRegen = (base.manaRegen || 0) + item.stats.manaRegen;
      if (item.stats.hpRegen) base.hpRegen = (base.hpRegen || 0) + item.stats.hpRegen;
      if (item.stats.omnivamp) base.omnivamp = (base.omnivamp || 0) + item.stats.omnivamp;
      if (item.stats.armorPen) base.armorPen = (base.armorPen || 0) + item.stats.armorPen;
      if (item.stats.abilityHaste) base.abilityHaste = (base.abilityHaste || 0) + item.stats.abilityHaste;
      if (item.stats.dodgeRate) base.dodgeRate = (base.dodgeRate || 0) + item.stats.dodgeRate;
    });

    base.hp = base.maxHp;
    base.mp = base.maxMp;

    const finalStats: Stats = {
        ...base,
        strength: baseAttributes.strength,
        agility: baseAttributes.agility,
        intelligence: baseAttributes.intelligence,
        stamina: baseAttributes.stamina,
        hp: base.hp || 100,
        mp: base.mp || 50
    };
    return finalStats;
  }, [level, equipped, baseAttributes]);

  // Refs for combat loop to access latest state without triggering re-renders inside interval
  const combatRef = useRef({
      state: combatState,
      inventory: inventory,
      equipped: equipped,
      playerStats: playerStats,
      materials: materials,
      discoveredItems: discoveredItems,
      explorationProgress: explorationProgress,
      exp: exp
  });

  // Sync Refs
  useEffect(() => {
      combatRef.current = {
          state: combatState,
          inventory,
          equipped,
          playerStats,
          materials,
          discoveredItems,
          explorationProgress,
          exp
      };
  }, [combatState, inventory, equipped, playerStats, materials, discoveredItems, explorationProgress, exp]);

  const showNotify = (msg: string, type: 'success'|'error' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const addExp = (amount: number) => {
    if (level >= MAX_LEVEL) return;
    let newExp = exp + amount;
    let newLevel = level;
    let nextLevelExp = getNextLevelExp(newLevel);
    let levelsGained = 0;
    while (newExp >= nextLevelExp && newLevel < MAX_LEVEL) {
      newExp -= nextLevelExp;
      newLevel++;
      levelsGained++;
      nextLevelExp = getNextLevelExp(newLevel);
    }
    if (levelsGained > 0) {
        showNotify(`升级了！你现在是 ${newLevel} 级！获得 ${levelsGained * 5} 属性点。`);
        setStatPoints(prev => prev + (levelsGained * 5));
        // Heal on level up
        setCombatState(prev => ({ ...prev, playerHp: playerStats.maxHp || 100, playerMp: playerStats.maxMp || 50 }));
    }
    if (newLevel === MAX_LEVEL) newExp = 0;
    setExp(newExp);
    setLevel(newLevel);
  };

  // --- COMBAT LOGIC START ---

  const handleStartAdventure = (zone: { id: string, name: string }, enemyId?: string) => {
      // Initialize combat
      const zoneData = ZONES.find(z => z.id === zone.id);
      if (!zoneData) return;

      // Select first enemy
      let enemy: Enemy | undefined;
      if (enemyId) {
          enemy = ENEMIES.find(e => e.id === enemyId);
      } else {
          // Pick random normal enemy
          const id = zoneData.enemyIds[Math.floor(Math.random() * zoneData.enemyIds.length)];
          enemy = ENEMIES.find(e => e.id === id);
      }

      if (!enemy) return;

      setCombatState({
          isActive: true,
          zoneId: zone.id,
          currentEnemy: enemy,
          enemyHp: enemy.hp,
          playerHp: playerStats.hp || 100,
          playerMp: playerStats.mp || 50,
          logs: [`开始探索 ${zone.name}...`, `遭遇了 Lv.${enemy.level} ${enemy.name}!`],
          isRespawning: false,
          isBossFight: !!enemyId,
          battleBuffs: {},
          turnProcessing: false,
          accumulatedLoot: { gold: 0, exp: 0, materials: {}, items: [] }
      });
  };

  const handleExitCombat = () => {
      // Prevent exit during boss fight if boss is still alive
      if (combatState.isBossFight && combatState.enemyHp > 0) {
          showNotify("BOSS 战中无法撤退！", "error");
          return;
      }

      // Claim loot before exiting if any
      const loot = combatState.accumulatedLoot;
      if (loot.gold > 0 || loot.exp > 0 || Object.keys(loot.materials).length > 0) {
          showNotify(`冒险结束。获得 ${loot.gold}金币`);
      }
      setCombatState(prev => ({ ...prev, isActive: false, zoneId: null }));
  };

  // Helper: Handle Enemy Defeat
  const handleEnemyDefeat = (enemy: Enemy, zoneId: string, currentLoot: LootResult, hp: number, mp: number, isBoss: boolean) => {
      // Calculate Rewards
      const zone = ZONES.find(z => z.id === zoneId);
      if (!zone) return;

      const levelDiff = level - enemy.level;
      let mult = 1.0;
      if (levelDiff > 10) mult = 0;
      else if (levelDiff > 5) mult = 0.5;

      const goldGain = Math.floor(enemy.goldReward * mult);
      const expGain = Math.floor(enemy.expReward * mult);
      
      // Update Global State immediately
      setGold(g => g + goldGain);
      addExp(expGain);

      // Drops
      const newMats = { ...combatRef.current.materials };
      let dropText = "";
      enemy.drops.forEach(d => {
          if (Math.random() < d.chance * mult * zone.dropRateMultiplier) {
              const qty = Math.floor(Math.random() * (d.max - d.min + 1)) + d.min;
              newMats[d.material] = (newMats[d.material] || 0) + qty;
              dropText += ` ${MATERIAL_NAMES[d.material]}x${qty}`;
          }
      });
      setMaterials(newMats);

      // Item Drops
      const droppedItems: CraftedItem[] = [];
      if (enemy.equipmentDrops) {
          enemy.equipmentDrops.forEach(ed => {
              if (Math.random() < ed.chance * mult) {
                  const bp = EQUIPMENT_DATABASE[ed.equipmentId];
                  if (bp) {
                      const newItem: CraftedItem = { ...bp, uniqueId: Math.random().toString(), createdAt: Date.now(), materialCost: 0 };
                      droppedItems.push(newItem);
                      dropText += ` [${newItem.name}]`;
                  }
              }
          });
      }
      if (droppedItems.length > 0) {
          setInventory(prev => [...prev, ...droppedItems]);
           // Auto discover
            const newDiscovered = [...combatRef.current.discoveredItems];
            let discChanged = false;
            droppedItems.forEach(i => {
                if (!newDiscovered.includes(i.id)) {
                    newDiscovered.push(i.id);
                    discChanged = true;
                }
            });
            if (discChanged) setDiscoveredItems(newDiscovered);
      }

      // Update Exploration
      if (!isBoss) {
          setExplorationProgress(prev => ({
              ...prev,
              [zoneId]: Math.min(100, (prev[zoneId] || 0) + 2)
          }));
      }

      const winLog = `💀 击败了 ${enemy.name}! +${goldGain}G +${expGain}XP ${dropText}`;
      
      const newAccumulated = {
          gold: currentLoot.gold + goldGain,
          exp: currentLoot.exp + expGain,
          materials: { ...currentLoot.materials }, // Note: Materials merged in global state already, this is just for log/tracking
          items: [...currentLoot.items, ...droppedItems]
      };

      // Heal logic: Restore 30% Max HP after defeat
      const maxHp = combatRef.current.playerStats.maxHp || 100;
      const healAmount = Math.floor(maxHp * 0.3);
      const newHp = Math.min(maxHp, hp + healAmount);

      if (isBoss) {
          // Boss Fight Ends
          setCombatState(prev => ({
              ...prev,
              isActive: false, // End combat
              enemyHp: 0,
              playerHp: newHp,
              playerMp: mp,
              logs: [...prev.logs.slice(-4), winLog, "🏆 区域首领已被击败！冒险结束。"],
              accumulatedLoot: newAccumulated
          }));
          showNotify(`击败了首领 ${enemy.name}!`);
      } else {
          // Continue Loop
          setCombatState(prev => ({
              ...prev,
              enemyHp: 0,
              playerHp: newHp,
              playerMp: mp,
              isRespawning: true, // Pause ticks
              logs: [...prev.logs.slice(-4), winLog, `💚 休息片刻，恢复了 ${healAmount}生命。`, "🔍 正在寻找下一个敌人..."],
              accumulatedLoot: newAccumulated
          }));

          // Set timer for next spawn
          setTimeout(() => {
              // Check if user cancelled combat during wait
              if (!combatRef.current.state.isActive) return;

              // Pick next enemy
              const nextId = zone.enemyIds[Math.floor(Math.random() * zone.enemyIds.length)];
              const nextEnemy = ENEMIES.find(e => e.id === nextId);
              
              if (nextEnemy) {
                  setCombatState(prev => ({
                      ...prev,
                      currentEnemy: nextEnemy,
                      enemyHp: nextEnemy.hp,
                      isRespawning: false,
                      logs: [...prev.logs, `⚔️ 遭遇了 Lv.${nextEnemy.level} ${nextEnemy.name}`]
                  }));
              }
          }, 1500); // 1.5s delay
      }
  };

  const handlePlayerDefeat = (currentExp: number) => {
      setDeathCount(prev => prev + 1);
      
      // XP Penalty: 10% of current XP
      const penalty = Math.floor(currentExp * 0.1);
      setExp(prev => Math.max(0, prev - penalty));

      setCombatState(prev => ({
          ...prev,
          isActive: false,
          playerHp: 0,
          logs: [...prev.logs, "💀 你被打败了..."]
      }));
      
      showNotify(`战斗失败！损失了 ${penalty} 经验。`, 'error');
  };

  // Auto-Combat Loop
  useEffect(() => {
      let combatTimer: ReturnType<typeof setInterval>;

      const tick = () => {
          const { state, playerStats: currentStats, equipped: currentEquipped, exp: currentExp } = combatRef.current;
          
          if (!state.isActive) return;
          if (state.isRespawning) return; // Wait for respawn timeout handled elsewhere
          if (!state.currentEnemy) return;
          if (state.playerHp <= 0) return; // Player dead
          if (state.enemyHp <= 0) return; // Enemy dead

          // 1. REGEN (Approximate for 1s tick)
          const pMaxHp = currentStats.maxHp || 100;
          const pMaxMp = currentStats.maxMp || 50;
          let newPlayerHp = state.playerHp;
          let newPlayerMp = Math.min(pMaxMp, state.playerMp + (currentStats.manaRegen || 1));
          if (currentStats.hpRegen) {
              newPlayerHp = Math.min(pMaxHp, newPlayerHp + currentStats.hpRegen);
          }

          // 2. PLAYER ATTACK
          // Calculate Stats (Base + Buffs)
          const buffs = state.battleBuffs;
          const baseAtk = (currentStats.attack || 5) + (buffs.attack || 0);
          const magicPwr = (currentStats.magicPower || 0) + (buffs.magicPower || 0);
          const critRate = (currentStats.critRate || 0);
          const critDmg = (currentStats.critDamage || 0);
          const omnivamp = (currentStats.omnivamp || 0) + (buffs.omnivamp || 0);
          const armorPen = currentStats.armorPen || 0;

          // Elements
          const pAtkEle = currentEquipped.mainHand?.element || 'none';
          const eDefEle = state.currentEnemy.element || 'none';
          const pEleMod = getElementMultiplier(pAtkEle, eDefEle);

          // Dmg Calc
          const eDef = Math.max(0, state.currentEnemy.defense - armorPen);
          const physRaw = Math.max(1, baseAtk - eDef);
          const magicRaw = Math.max(0, (magicPwr * 0.5) - (state.currentEnemy.magicResist || 0));
          
          let totalDmg = (physRaw + magicRaw) * pEleMod * (0.9 + Math.random() * 0.2); // Variance
          let isCrit = false;
          if (Math.random() < critRate) {
              isCrit = true;
              totalDmg *= (2.0 + critDmg);
          }
          
          const finalDmg = Math.floor(totalDmg);
          let newEnemyHp = state.enemyHp - finalDmg;

          // Vamp
          if (omnivamp > 0) {
              newPlayerHp = Math.min(pMaxHp, newPlayerHp + Math.floor(finalDmg * omnivamp));
          }

          let logEntry = `⚔️ 你对 ${state.currentEnemy.name} 造成 ${finalDmg} 伤害${isCrit ? ' (暴击!)' : ''}`;
          
          // 3. CHECK ENEMY DEATH
          if (newEnemyHp <= 0) {
              handleEnemyDefeat(state.currentEnemy, state.zoneId!, state.accumulatedLoot, newPlayerHp, newPlayerMp, state.isBossFight);
              return; // Stop tick
          }

          // 4. ENEMY ATTACK (If alive)
          const eAtk = state.currentEnemy.attack;
          const pDef = (currentStats.defense || 0) + (buffs.defense || 0);
          const pDefEle = currentEquipped.chest?.element || 'none';
          const eAtkEle = state.currentEnemy.element || 'none';
          const eEleMod = getElementMultiplier(eAtkEle, pDefEle);

          // Simple enemy logic
          let enemyDmgRaw = eAtk * eEleMod * (0.9 + Math.random() * 0.2);
          let isSkill = false;
          let skillName = "";
          
          // Enemy Skill Chance
          if (state.currentEnemy.skills) {
              for (const s of state.currentEnemy.skills) {
                  if (Math.random() < s.triggerChance * 0.3) { // 30% of base chance per tick to avoid spam
                      enemyDmgRaw *= s.damageMultiplier;
                      isSkill = true;
                      skillName = s.name;
                      break;
                  }
              }
          }

          const enemyDmgFinal = Math.max(0, Math.floor(enemyDmgRaw - pDef));
          newPlayerHp -= enemyDmgFinal;

          let eLogEntry = isSkill 
            ? `⚠️ ${state.currentEnemy.name} 使用 [${skillName}] 造成 ${enemyDmgFinal} 伤害!`
            : `🛡️ ${state.currentEnemy.name} 攻击造成 ${enemyDmgFinal} 伤害。`;

          // 5. UPDATE STATE
          if (newPlayerHp <= 0) {
              handlePlayerDefeat(currentExp);
          } else {
              setCombatState(prev => ({
                  ...prev,
                  playerHp: newPlayerHp,
                  playerMp: newPlayerMp,
                  enemyHp: newEnemyHp,
                  logs: [...prev.logs.slice(-5), logEntry, eLogEntry] // Keep log size manageable
              }));
          }
      };

      if (combatState.isActive && !combatState.isRespawning) {
          const spd = Math.max(0.2, playerStats.attackSpeed || 1);
          const intervalMs = Math.floor(1000 / spd); // Higher speed = faster ticks
          combatTimer = setInterval(tick, Math.max(200, intervalMs)); // Cap at 200ms
      }

      return () => clearInterval(combatTimer);
  }, [combatState.isActive, combatState.isRespawning, combatState.currentEnemy, playerStats]); 

  const handleConsumeItemInBattle = (item: CraftedItem) => {
      // Remove from inventory
      setInventory(prev => prev.filter(i => i.uniqueId !== item.uniqueId));
      
      // Apply effects
      let hpHeal = item.stats.hp || 0;
      let mpHeal = item.stats.mp || 0;
      let buffs: Stats = {};
      
      if (item.type === 'consumable') {
          // Extract buffs
          if (item.stats.attack) buffs.attack = item.stats.attack;
          if (item.stats.defense) buffs.defense = item.stats.defense;
          if (item.stats.magicPower) buffs.magicPower = item.stats.magicPower;
          if (item.stats.omnivamp) buffs.omnivamp = item.stats.omnivamp;
      }

      setCombatState(prev => ({
          ...prev,
          playerHp: Math.min(playerStats.maxHp || 100, prev.playerHp + hpHeal),
          playerMp: Math.min(playerStats.maxMp || 50, prev.playerMp + mpHeal),
          battleBuffs: {
              ...prev.battleBuffs,
              attack: (prev.battleBuffs.attack || 0) + (buffs.attack || 0),
              defense: (prev.battleBuffs.defense || 0) + (buffs.defense || 0),
              magicPower: (prev.battleBuffs.magicPower || 0) + (buffs.magicPower || 0),
              omnivamp: (prev.battleBuffs.omnivamp || 0) + (buffs.omnivamp || 0),
          },
          logs: [...prev.logs, `✨ 使用了 ${item.name}`]
      }));
  };

  // --- COMBAT LOGIC END ---

  const handleAllocatePoint = (stat: 'strength' | 'agility' | 'intelligence' | 'stamina') => {
      if (statPoints <= 0) return;
      setBaseAttributes(prev => ({
          ...prev,
          [stat]: prev[stat] + 1
      }));
      setStatPoints(prev => prev - 1);
  };

  const updateExploration = (zoneId: string, amount: number) => {
      setExplorationProgress(prev => {
          const current = prev[zoneId] || 0;
          const newVal = Math.min(100, current + amount);
          return { ...prev, [zoneId]: newVal };
      });
  };

  // Logic to generate daily market state
  const generateDailyMarket = (currentDay: number) => {
      // 1. Pick a random Event
      let event = MARKET_EVENTS[0];
      if (Math.random() > 0.7) {
          const specialEvents = MARKET_EVENTS.slice(1);
          event = specialEvents[Math.floor(Math.random() * specialEvents.length)];
      }
      setCurrentEvent(event);

      // 2. Generate Material Prices & STOCKS based on Event
      const newPrices: MarketTrend = {};
      const newStocks: Record<string, Record<string, number>> = {};

      Object.values(MERCHANTS).forEach(m => {
          newStocks[m.id] = {};
          
          m.materials.forEach(mat => {
              // Prices
              const range = m.basePrices[mat];
              const randomFactor = 0.9 + Math.random() * 0.2;
              const eventFactor = event.priceModifiers[mat] || 1.0;
              let price = Math.floor((range.min + Math.random() * (range.max - range.min)) * randomFactor * eventFactor);
              price = Math.max(1, price);
              newPrices[mat] = price;

              // Stocks
              const stockRange = m.defaultStock?.[mat] || { min: 10, max: 20 };
              const scarcityFactor = eventFactor > 1.2 ? 0.5 : 1.0;
              let stock = Math.floor((stockRange.min + Math.random() * (stockRange.max - stockRange.min)) * scarcityFactor);
              newStocks[m.id][mat] = Math.max(0, stock);
          });
      });
      setMarketPrices(newPrices);
      setMerchantStocks(newStocks);

      // 3. Generate Buyer Offers
      const newOffers: BuyerOffer[] = [];
      const buyerKeys = Object.keys(BUYER_NPCS);
      const numOffers = 1 + Math.floor(Math.random() * 3); // 1 to 3 buyers per day

      for (let i = 0; i < numOffers; i++) {
          const buyerKey = buyerKeys[Math.floor(Math.random() * buyerKeys.length)];
          const buyer = BUYER_NPCS[buyerKey];
          const wantedType = buyer.preferredTypes[Math.floor(Math.random() * buyer.preferredTypes.length)];
          
          let specificId: string | undefined = undefined;
          let desc = `我们需要一些${wantedType === 'weapon' ? '武器' : wantedType === 'armor' ? '防具' : wantedType === 'accessory' ? '饰品' : '药剂'}。`;
          
          if (Math.random() > 0.7) {
              const possibleItems = Object.values(EQUIPMENT_DATABASE).filter(e => e.type === wantedType);
              if (possibleItems.length > 0) {
                  const target = possibleItems[Math.floor(Math.random() * possibleItems.length)];
                  specificId = target.id;
                  desc = `我正在寻找${target.name}，你有货吗？`;
              }
          }

          newOffers.push({
              id: Math.random().toString(36).substr(2, 9),
              buyerId: buyer.id,
              wantedType: wantedType,
              wantedSpecificId: specificId,
              // Price Multiplier: 1.2 to 1.8x material cost
              priceMultiplier: 1.2 + Math.random() * 0.6,
              quantityNeeded: 1 + Math.floor(Math.random() * 3), // 1 to 3 items
              currentQuantity: 0,
              description: desc
          });
      }
      setBuyerOffers(newOffers);
  };

  // Actions
  const handleCraft = (blueprint: EquipmentBase) => {
    const newMats = { ...materials };
    for (const [mat, cost] of Object.entries(blueprint.requires)) {
        newMats[mat as MaterialType] = (newMats[mat as MaterialType] || 0) - (cost || 0);
    }
    
    const roll = Math.random();
    let quality: Quality = 'white';
    let statMult = 1;
    
    if (roll > 0.98) { quality = 'orange'; statMult = 2.0; }
    else if (roll > 0.90) { quality = 'purple'; statMult = 1.5; }
    else if (roll > 0.75) { quality = 'blue'; statMult = 1.3; }
    else if (roll > 0.50) { quality = 'green'; statMult = 1.1; }

    let costAtCraft = 0;
    Object.entries(blueprint.requires).forEach(([m, amt]) => {
        costAtCraft += (marketPrices[m as MaterialType] || 1) * (amt as number);
    });

    const newItem: CraftedItem = {
      ...blueprint,
      uniqueId: Math.random().toString(36).substr(2, 9),
      quality,
      createdAt: Date.now(),
      materialCost: costAtCraft, 
      stats: {
        ...blueprint.stats,
        attack: blueprint.stats.attack ? Math.floor(blueprint.stats.attack * statMult) : undefined,
        defense: blueprint.stats.defense ? Math.floor(blueprint.stats.defense * statMult) : undefined,
        magicPower: blueprint.stats.magicPower ? Math.floor(blueprint.stats.magicPower * statMult) : undefined,
      }
    };

    setMaterials(newMats);
    setInventory([...inventory, newItem]);
    addExp(blueprint.baseExp);
    
    if (!discoveredItems.includes(blueprint.id)) {
        setDiscoveredItems(prev => [...prev, blueprint.id]);
    }
    
    showNotify(blueprint.type === 'consumable' ? `炼制了${blueprint.name}！` : `打造了${QUALITY_NAMES[quality]}的${blueprint.name}！`);
  };

  const handleBuy = (merchantId: string, itemKey: string, price: number, isEquipment = false) => {
    if (isEquipment) {
        // Buying an Item
        setGold(g => g - price);
        const blueprint = EQUIPMENT_DATABASE[itemKey];
        if (blueprint) {
            const newItem: CraftedItem = {
                ...blueprint,
                uniqueId: Math.random().toString(36).substr(2, 9),
                quality: 'white', // Purchased items are standard quality
                createdAt: Date.now(),
                materialCost: price // Use price as cost basis
            };
            setInventory(prev => [...prev, newItem]);
            if (!discoveredItems.includes(blueprint.id)) {
                setDiscoveredItems(prev => [...prev, blueprint.id]);
            }
            showNotify(`购买了 ${blueprint.name}`);
        }
    } else {
        // Buying a Material
        const material = itemKey as MaterialType;
        const currentStock = merchantStocks[merchantId]?.[material] || 0;
        if (currentStock <= 0) {
            showNotify('该商品缺货了', 'error');
            return;
        }

        setGold(g => g - price);
        setMaterials(m => ({ ...m, [material]: (m[material] || 0) + 1 }));
        setMerchantStocks(prev => ({
            ...prev,
            [merchantId]: {
                ...prev[merchantId],
                [material]: prev[merchantId][material] - 1
            }
        }));
    }
  };

  const handleSellToNpc = (offerId: string, itemUniqueId: string, price: number) => {
      setBuyerOffers(prev => prev.map(offer => {
          if (offer.id === offerId) {
              const newQty = offer.currentQuantity + 1;
              return { ...offer, currentQuantity: newQty };
          }
          return offer;
      }).filter(o => o.currentQuantity < o.quantityNeeded)); 

      setInventory(prev => prev.filter(i => i.uniqueId !== itemUniqueId));
      setGold(g => g + price);
      showNotify(`向收购商出售了装备，获得 ${price} 金币！`);
  };

  const handleEquip = (item: CraftedItem) => {
    if (!item.slot) {
        console.error("Item has no slot:", item);
        return;
    }

    setEquipped(prev => ({
      ...prev,
      [item.slot]: item
    }));
    
    let newInv = inventory.filter(i => i.uniqueId !== item.uniqueId);
    
    const currentlyEquipped = equipped[item.slot];
    if (currentlyEquipped) {
        newInv.push(currentlyEquipped);
    }
    
    setInventory(newInv);
    showNotify(`装备了 ${item.name}`);
  };

  const handleSell = (item: CraftedItem) => {
    const price = Math.floor(item.basePrice * 0.5); 
    setGold(g => g + price);
    setInventory(inv => inv.filter(i => i.uniqueId !== item.uniqueId));
    showNotify(`出售 ${item.name} 获得了 ${price}金币`);
  };

  const handleFulfillOrder = (orderId: string, itemId: string) => {
    const order = orders.find(o => o.id === orderId);
    const item = inventory.find(i => i.uniqueId === itemId);
    
    if (order && item) {
        setGold(g => g + order.price);
        addExp(order.exp);
        setInventory(inv => inv.filter(i => i.uniqueId !== itemId));
        setOrders(ords => ords.filter(o => o.id !== orderId));
        showNotify(`订单完成！赚取了 ${order.price}金币`);
    }
  };

  const handleRest = () => {
    setDay(d => d + 1);
    setCombatState(prev => ({ ...prev, playerHp: playerStats.maxHp || 100, playerMp: playerStats.maxMp || 50 }));
    showNotify("新的一天开始了，市场库存已刷新，状态已恢复。");
  };

  const handleSaveGame = () => {
      if (window.confirm('确定要覆盖当前的存档吗？')) {
          const gameState = {
              day, gold, level, exp, deathCount, materials, inventory, equipped, orders,
              marketPrices, statPoints, baseAttributes, discoveredItems, explorationProgress,
              currentEvent, buyerOffers, merchantStocks
          };
          try {
              localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
              showNotify("💾 游戏进度已保存！");
          } catch (e) {
              showNotify("保存失败，请检查浏览器设置。", "error");
          }
      }
  };

  useEffect(() => {
      const newDiscovered = new Set(discoveredItems);
      let changed = false;
      inventory.forEach(i => {
          if (!newDiscovered.has(i.id)) {
              newDiscovered.add(i.id);
              changed = true;
          }
      });
      Object.values(equipped).forEach((entry) => {
          const i = entry as CraftedItem;
          if (i && !newDiscovered.has(i.id)) {
              newDiscovered.add(i.id);
              changed = true;
          }
      });
      if (changed) {
          setDiscoveredItems(Array.from(newDiscovered));
      }
  }, [inventory, equipped]);

  useEffect(() => {
    // If this is the initial load of a saved game, skip regeneration to preserve saved market data
    if (isLoadedGame.current) {
        isLoadedGame.current = false;
        return;
    }

    generateDailyMarket(day);

    const newOrders: GameOrder[] = [];
    const numOrders = 1 + Math.floor(Math.random() * 2);
    const itemKeys = Object.keys(EQUIPMENT_DATABASE);
    
    for (let i = 0; i < numOrders; i++) {
        const itemKey = itemKeys[Math.floor(Math.random() * itemKeys.length)];
        const item = EQUIPMENT_DATABASE[itemKey];
        if (item.type === 'consumable') continue;

        const qualities: Quality[] = ['white', 'green'];
        if (level > 5) qualities.push('blue');
        const reqQuality = qualities[Math.floor(Math.random() * qualities.length)];
        
        newOrders.push({
            id: Math.random().toString(),
            npc: { name: '村民', avatar: '🧔', type: '居民' },
            equipmentId: item.id,
            requiredQuality: reqQuality,
            price: Math.floor(item.basePrice * (reqQuality === 'white' ? 1.5 : reqQuality === 'green' ? 2.5 : 4)),
            exp: Math.floor(item.baseExp * 1.5),
            message: `我需要一个${QUALITY_NAMES[reqQuality]}或更好品质的${item.name}。`,
            expiresAt: day + 1
        });
    }
    setOrders(newOrders);

  }, [day]);

  // Tab Definitions for Bottom Bar
  const TABS = [
      { id: 'battle', icon: '⚔️', label: '冒险' },
      { id: 'craft', icon: '🔨', label: '铁匠' },
      { id: 'inventory', icon: '🎒', label: '背包' },
      { id: 'market', icon: '⚖️', label: '市场' },
      { id: 'orders', icon: '📜', label: '订单' },
      { id: 'compendium', icon: '📖', label: '图鉴' },
  ];

  return (
    <div className="flex flex-col h-screen w-full bg-gray-900 text-gray-100 font-sans overflow-hidden relative select-none">
      
      {/* Drawer Wrapper for PlayerPanel */}
      <div 
        className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-out ${isPlayerPanelOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
          <PlayerPanel 
            level={level} 
            exp={exp} 
            expToNext={getNextLevelExp(level)} 
            gold={gold} 
            day={day} 
            stats={playerStats} 
            materials={materials}
            statPoints={statPoints}
            onAllocatePoint={handleAllocatePoint}
            onClose={() => setIsPlayerPanelOpen(false)}
          />
      </div>

      {/* Backdrop */}
      {isPlayerPanelOpen && (
          <div 
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsPlayerPanelOpen(false)}
          />
      )}
      
      {/* Top Header - Status Only */}
      <div className="h-16 border-b border-gray-700 flex items-center px-4 justify-between bg-gray-800 shrink-0 z-30 shadow-md">
            {/* Avatar / Player Toggle Button */}
            <button
                onClick={() => setIsPlayerPanelOpen(true)}
                className="flex items-center gap-3 bg-gray-700/50 hover:bg-gray-700 hover:shadow-lg pl-1 pr-4 py-1 rounded-full border border-gray-600 transition-all group mr-2 shrink-0"
            >
                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-xl border-2 border-gray-600 group-hover:border-yellow-500 transition-colors">
                    🧙‍♂️
                </div>
                <div className="flex flex-col items-start leading-none">
                    <span className="text-sm font-bold text-gray-200 group-hover:text-white">Lv.{level} 铁匠</span>
                    <div className="flex items-center gap-2">
                         <span className="text-[10px] text-yellow-500 font-mono">🪙 {gold}</span>
                         {statPoints > 0 && <span className="text-[8px] bg-red-500 text-white px-1 rounded animate-pulse">!</span>}
                    </div>
                </div>
            </button>

            <div className="flex gap-2">
                <button 
                    onClick={handleSaveGame}
                    disabled={combatState.isActive}
                    className={`bg-blue-700 hover:bg-blue-600 px-3 py-2 rounded-lg border border-blue-600 flex items-center gap-2 text-white font-bold transition-all hover:shadow-lg active:translate-y-0.5 shrink-0 text-sm ${combatState.isActive ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <span>💾</span> <span className="hidden md:inline">保存</span>
                </button>
                
                <button 
                    onClick={handleRest}
                    disabled={combatState.isActive}
                    className={`bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-lg border border-gray-600 flex items-center gap-2 text-yellow-400 font-bold transition-all hover:shadow-lg active:translate-y-0.5 shrink-0 text-sm ${combatState.isActive ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <span>🌙</span> <span className="hidden md:inline">休息</span>
                </button>
            </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative bg-gray-900 pb-0">
            {currentView === 'craft' && (
                <CraftingView materials={materials} onCraft={handleCraft} gold={gold} />
            )}
            {currentView === 'inventory' && (
                <InventoryView inventory={inventory} equipped={equipped} onEquip={handleEquip} onSell={handleSell} />
            )}
            {currentView === 'market' && (
                <MarketView 
                    gold={gold} 
                    marketPrices={marketPrices} 
                    currentEvent={currentEvent}
                    buyerOffers={buyerOffers}
                    inventory={inventory}
                    merchantStocks={merchantStocks}
                    onBuy={handleBuy}
                    onSellToNpc={handleSellToNpc}
                />
            )}
            {currentView === 'orders' && (
                <OrdersView orders={orders} inventory={inventory} onFulfill={handleFulfillOrder} />
            )}
            {currentView === 'battle' && (
                <BattleView 
                    stats={playerStats} 
                    playerLevel={level} 
                    inventory={inventory}
                    equipped={equipped}
                    explorationProgress={explorationProgress}
                    combatState={combatState}
                    onStartAdventure={handleStartAdventure}
                    onExitCombat={handleExitCombat}
                    onConsumeItem={handleConsumeItemInBattle}
                />
            )}
            {currentView === 'compendium' && (
                <CompendiumView discoveredItems={discoveredItems} playerLevel={level} />
            )}
      </div>

      {/* Bottom Navigation Bar */}
      <div className="h-16 bg-gray-800 border-t border-gray-700 flex items-center justify-around shrink-0 z-30 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] pb-safe relative">
         {/* Combat Status Indicator Overlay */}
         {combatState.isActive && currentView !== 'battle' && (
             <div className="absolute top-0 left-0 right-0 h-1 bg-red-600 animate-pulse z-40"></div>
         )}

        {TABS.map((tab) => {
            const isActive = currentView === tab.id;
            return (
                <button
                    key={tab.id}
                    onClick={() => setCurrentView(tab.id as any)}
                    className={`flex flex-col items-center justify-center w-full h-full transition-all active:scale-95 ${
                        isActive 
                        ? 'text-blue-400 bg-gray-800/50' 
                        : 'text-gray-500 hover:text-gray-300 hover:bg-gray-700/30'
                    }`}
                >
                    <span className={`text-xl mb-0.5 ${isActive ? 'scale-110' : ''} transition-transform relative`}>
                        {tab.icon}
                        {tab.id === 'battle' && combatState.isActive && (
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></span>
                        )}
                    </span>
                    <span className={`text-[10px] font-bold ${isActive ? 'text-blue-400' : 'text-gray-500'}`}>{tab.label}</span>
                </button>
            );
        })}
      </div>

      {/* Notifications */}
      {notification && (
        <div className={`fixed bottom-20 right-6 left-6 md:left-auto md:w-auto px-6 py-3 rounded-xl shadow-2xl flex items-center justify-center md:justify-start gap-3 animate-float-up z-[60] backdrop-blur-md border ${
            notification.type === 'success' ? 'bg-green-900/90 border-green-500/50 text-white' : 'bg-red-900/90 border-red-500/50 text-white'
        }`}>
            <span className="text-xl">{notification.type === 'success' ? '✨' : '⚠️'}</span>
            <span className="font-bold tracking-wide text-sm">{notification.msg}</span>
        </div>
      )}
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);
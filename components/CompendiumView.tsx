import React, { useState } from 'react';
import { EQUIPMENT_DATABASE, QUALITY_COLORS, QUALITY_BG_COLORS, STAT_TRANSLATIONS, SLOT_NAMES, MATERIAL_ICONS, MATERIAL_NAMES, ELEMENT_COLORS, ELEMENT_ICONS, ELEMENT_NAMES, ZONES, ENEMIES } from '../constants';
import { EquipmentType, MaterialType, Enemy } from '../types';

interface CompendiumViewProps {
  discoveredItems: string[];
  playerLevel: number;
}

const EQUIPMENT_CATEGORIES = [
  { id: 'weapon', label: '武器', icon: '⚔️' },
  { id: 'armor', label: '防具', icon: '🛡️' },
  { id: 'accessory', label: '饰品', icon: '💍' },
  { id: 'consumable', label: '药剂', icon: '🧪' }
] as const;

export function CompendiumView({ discoveredItems, playerLevel }: CompendiumViewProps) {
  const [activeTab, setActiveTab] = useState<'equipment' | 'bestiary'>('equipment');
  const [selectedEqType, setSelectedEqType] = useState<EquipmentType>('weapon');

  // --- Equipment Data ---
  const allItems = Object.values(EQUIPMENT_DATABASE);
  const filteredItems = allItems.filter(item => item.type === selectedEqType);
  const totalDiscovered = discoveredItems.length;
  const totalItems = allItems.length;
  const equipmentProgress = Math.floor((totalDiscovered / totalItems) * 100);

  // --- Bestiary Data ---
  // Unlock monsters if the zone they belong to is unlocked (playerLevel >= zone.minLevel)
  const unlockedZones = ZONES.filter(z => playerLevel >= z.minLevel);
  const knownEnemyIds = new Set<string>();
  unlockedZones.forEach(z => {
      z.enemyIds.forEach(id => knownEnemyIds.add(id));
      if (z.bossId) knownEnemyIds.add(z.bossId);
  });
  
  const allEnemies = ENEMIES;
  const knownEnemies = allEnemies.filter(e => knownEnemyIds.has(e.id));
  
  // Bestiary Progress (Based on unlocked zones roughly, or simple count)
  const totalMonsters = allEnemies.length;
  const knownMonsterCount = knownEnemies.length;
  const monsterProgress = Math.floor((knownMonsterCount / totalMonsters) * 100);

  return (
    <div className="p-4 md:p-6 h-full flex flex-col">
       <div className="mb-6 flex items-center justify-between shrink-0">
         <div>
            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
                <span>📖</span> {activeTab === 'equipment' ? '装备图鉴' : '怪物图鉴'}
            </h2>
            <p className="text-gray-400 text-sm">
                {activeTab === 'equipment' ? '记录所有已知的装备蓝图与属性。' : '记录冒险途中遭遇的各类生物信息。'}
            </p>
         </div>
         <div className="text-right">
            <div className="text-2xl font-mono text-yellow-400 font-bold">
                {activeTab === 'equipment' ? equipmentProgress : monsterProgress}%
            </div>
            <div className="text-xs text-gray-500">
                收集进度 ({activeTab === 'equipment' ? `${totalDiscovered}/${totalItems}` : `${knownMonsterCount}/${totalMonsters}`})
            </div>
         </div>
       </div>

       {/* Main Tabs */}
       <div className="flex gap-2 mb-4 shrink-0">
          <button 
            onClick={() => setActiveTab('equipment')}
            className={`flex-1 py-2 rounded-lg font-bold transition-all ${activeTab === 'equipment' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            ⚔️ 装备
          </button>
          <button 
            onClick={() => setActiveTab('bestiary')}
            className={`flex-1 py-2 rounded-lg font-bold transition-all ${activeTab === 'bestiary' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            👹 怪物
          </button>
      </div>

      {activeTab === 'equipment' && (
          <>
            {/* Equipment Sub-Tabs */}
            <div className="grid grid-cols-4 gap-2 mb-6 bg-gray-800/50 p-1.5 rounded-xl border border-gray-700/50 shrink-0">
                {EQUIPMENT_CATEGORIES.map((cat) => (
                <button
                    key={cat.id}
                    onClick={() => setSelectedEqType(cat.id)}
                    className={`
                    relative flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 py-2 rounded-lg font-bold text-xs md:text-sm transition-all duration-300
                    ${selectedEqType === cat.id
                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                        : 'text-gray-400 hover:text-gray-100 hover:bg-gray-700/50'
                    }
                    `}
                >
                    <span className="text-base md:text-lg">{cat.icon}</span>
                    <span>{cat.label}</span>
                </button>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pb-20 no-scrollbar">
                {filteredItems.map(item => {
                    const isDiscovered = discoveredItems.includes(item.id);
                    
                    return (
                        <div key={item.id} className={`relative border rounded-xl p-4 transition-all flex flex-col gap-3 ${
                            isDiscovered 
                                ? `bg-gray-800 ${QUALITY_BG_COLORS[item.quality].replace('bg-', 'border-').split(' ')[1] || 'border-gray-600'}` 
                                : 'bg-gray-800/50 border-gray-700 opacity-60'
                        }`}>
                            <div className="flex items-start gap-4">
                                <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-3xl bg-black/30 shrink-0 relative ${!isDiscovered && 'grayscale'}`}>
                                    {item.icon}
                                    {item.element && item.element !== 'none' && isDiscovered && (
                                        <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center shadow-md border border-gray-700 text-xs ${ELEMENT_COLORS[item.element].split(' ')[1]}`}>
                                            {ELEMENT_ICONS[item.element]}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                        <h3 className={`font-bold truncate ${isDiscovered ? QUALITY_COLORS[item.quality] : 'text-gray-400'}`}>
                                            {item.name}
                                        </h3>
                                        {isDiscovered && <span className="text-[10px] bg-green-900 text-green-300 px-1.5 py-0.5 rounded border border-green-700 whitespace-nowrap ml-2">已收集</span>}
                                    </div>
                                    <div className="text-xs text-gray-500 mb-1 flex items-center gap-2">
                                        {SLOT_NAMES[item.slot]}
                                        {item.element && item.element !== 'none' && isDiscovered && (
                                            <span className={`flex items-center gap-1 px-1.5 rounded-full text-[10px] ${ELEMENT_COLORS[item.element]}`}>
                                                {ELEMENT_ICONS[item.element]} {ELEMENT_NAMES[item.element]}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-400 line-clamp-2">{item.description}</p>
                                </div>
                            </div>

                            {/* Stats Section */}
                            <div className="bg-black/20 rounded p-2 text-xs grid grid-cols-2 gap-x-4 gap-y-1">
                                {Object.entries(item.stats).map(([k, v]) => (
                                    <div key={k} className="flex justify-between text-gray-300">
                                        <span>{STAT_TRANSLATIONS[k] || k}</span>
                                        <span className="font-mono text-white">+{v}</span>
                                    </div>
                                ))}
                            </div>
                            
                            {/* Material Cost */}
                            <div className="mt-auto pt-2 border-t border-gray-700/50">
                                <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">所需材料</div>
                                <div className="flex flex-wrap gap-2">
                                    {Object.entries(item.requires).map(([mat, amt]) => (
                                        <div key={mat} className="flex items-center gap-1 text-xs text-gray-400 bg-gray-900/50 px-1.5 py-0.5 rounded">
                                            <span>{MATERIAL_ICONS[mat]}</span>
                                            <span>{MATERIAL_NAMES[mat]}</span>
                                            <span className="font-mono text-gray-300">x{amt}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
          </>
      )}

      {activeTab === 'bestiary' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pb-20 no-scrollbar">
              {knownEnemies.length === 0 ? (
                  <div className="col-span-full text-center py-20 text-gray-500 italic">
                      你还没有发现任何怪物。去冒险吧！
                  </div>
              ) : (
                  knownEnemies.map(enemy => (
                      <div key={enemy.id} className={`relative bg-gray-800 border rounded-xl p-4 flex flex-col gap-3 ${enemy.isBoss ? 'border-yellow-600/50 shadow-lg shadow-yellow-900/20' : 'border-gray-700'}`}>
                          {enemy.isBoss && <div className="absolute top-2 right-2 text-yellow-500 text-xs font-bold border border-yellow-500 px-1 rounded">BOSS</div>}
                          
                          <div className="flex items-center gap-4 border-b border-gray-700 pb-3">
                              <div className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl bg-black/40 relative border-2 ${enemy.isBoss ? 'border-yellow-600' : 'border-gray-600'}`}>
                                  {enemy.isBoss ? '👹' : '👾'}
                                  {enemy.element && enemy.element !== 'none' && (
                                        <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center shadow-md border border-gray-700 text-xs ${ELEMENT_COLORS[enemy.element].split(' ')[1]}`}>
                                            {ELEMENT_ICONS[enemy.element]}
                                        </div>
                                    )}
                              </div>
                              <div>
                                  <div className="flex items-center gap-2">
                                      <h3 className={`font-bold text-lg ${enemy.isBoss ? 'text-yellow-400' : 'text-gray-200'}`}>{enemy.name}</h3>
                                      <span className="bg-gray-700 text-gray-300 text-xs px-1.5 py-0.5 rounded font-mono">Lv.{enemy.level}</span>
                                  </div>
                                  <p className="text-xs text-gray-400 italic line-clamp-1">{enemy.description}</p>
                              </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs bg-black/20 p-2 rounded">
                              <div className="flex justify-between px-2 py-1 bg-gray-800/50 rounded">
                                  <span className="text-gray-400">生命</span>
                                  <span className="text-green-400 font-mono">{enemy.maxHp}</span>
                              </div>
                              <div className="flex justify-between px-2 py-1 bg-gray-800/50 rounded">
                                  <span className="text-gray-400">攻击</span>
                                  <span className="text-red-400 font-mono">{enemy.attack}</span>
                              </div>
                              <div className="flex justify-between px-2 py-1 bg-gray-800/50 rounded">
                                  <span className="text-gray-400">防御</span>
                                  <span className="text-gray-300 font-mono">{enemy.defense}</span>
                              </div>
                              <div className="flex justify-between px-2 py-1 bg-gray-800/50 rounded">
                                  <span className="text-gray-400">魔抗</span>
                                  <span className="text-blue-300 font-mono">{enemy.magicResist || 0}</span>
                              </div>
                          </div>

                          <div className="mt-auto">
                              <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">潜在掉落</div>
                              <div className="flex flex-wrap gap-1">
                                  {enemy.drops.map((drop, idx) => (
                                      <span key={idx} className="bg-gray-900 border border-gray-700 text-gray-300 px-1.5 py-0.5 rounded text-xs flex items-center gap-1" title={MATERIAL_NAMES[drop.material]}>
                                          {MATERIAL_ICONS[drop.material]}
                                      </span>
                                  ))}
                                  {enemy.equipmentDrops?.map((drop, idx) => (
                                      <span key={`eq-${idx}`} className="bg-gray-900 border border-yellow-900/30 text-yellow-600 px-1.5 py-0.5 rounded text-xs flex items-center gap-1">
                                          🎁
                                      </span>
                                  ))}
                                  {enemy.drops.length === 0 && !enemy.equipmentDrops && <span className="text-gray-600 text-xs">无</span>}
                              </div>
                          </div>
                      </div>
                  ))
              )}
          </div>
      )}
    </div>
  );
}
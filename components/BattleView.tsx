import React, { useState } from 'react';
import { Enemy, Stats, LootResult, Zone, CraftedItem, ElementType, EquipmentSlot, CombatState } from '../types';
import { ZONES, MATERIAL_NAMES, MATERIAL_ICONS, STAT_TRANSLATIONS, ELEMENT_ICONS, ELEMENT_NAMES, ELEMENT_COLORS, QUALITY_NAMES, ENEMIES } from '../constants';

interface BattleViewProps {
  stats: Stats;
  playerLevel: number;
  inventory: CraftedItem[];
  equipped: Partial<Record<EquipmentSlot, CraftedItem>>;
  explorationProgress: Record<string, number>;
  combatState: CombatState;
  onStartAdventure: (zone: { id: string, name: string }, enemyId?: string) => void;
  onExitCombat: () => void;
  onConsumeItem: (item: CraftedItem) => void;
}

export function BattleView({ stats, playerLevel, inventory, equipped, explorationProgress, combatState, onStartAdventure, onExitCombat, onConsumeItem }: BattleViewProps) {
  const [showInventory, setShowInventory] = useState(false);

  // If fighting, show battle interface
  if (combatState.isActive) {
    const activeEnemy = combatState.currentEnemy;
    if (!activeEnemy) return <div>Loading...</div>;

    const consumables = inventory.filter(i => i.type === 'consumable');
    const playerAtkElement: ElementType = equipped.mainHand?.element || 'none';
    const playerDefElement: ElementType = equipped.chest?.element || 'none';
    const enemyElement = activeEnemy.element || 'none';
    const zoneName = combatState.zoneId ? ZONES.find(z => z.id === combatState.zoneId)?.name : '未知区域';
    const zoneIcon = combatState.zoneId ? ZONES.find(z => z.id === combatState.zoneId)?.icon : '🗺️';
    
    // Determine if retreat is allowed
    const canRetreat = !(combatState.isBossFight && combatState.enemyHp > 0);

    return (
      <div className="p-6 h-full flex flex-col items-center justify-center relative">
        <div className={`w-full max-w-2xl bg-gray-800 rounded-2xl p-8 border shadow-2xl relative overflow-hidden flex flex-col h-[600px] transition-colors duration-500 ${activeEnemy.isBoss ? 'border-red-600/50 shadow-red-900/20' : 'border-gray-700'}`}>
             
             {/* Battle Header */}
             <div className="absolute top-2 left-4 text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                 <span>{zoneIcon}</span>
                 {zoneName}
                 <span className="text-gray-600">|</span>
                 {activeEnemy.isBoss && <span className="bg-red-600 text-white px-1.5 rounded text-[10px]">BOSS</span>}
                 <span className={`${activeEnemy.isBoss ? 'text-red-400 font-bold' : 'text-gray-400'}`}>Lv.{activeEnemy.level} {activeEnemy.name}</span>
                 {enemyElement !== 'none' && (
                     <span className={`px-1.5 rounded-full text-[10px] ${ELEMENT_COLORS[enemyElement]}`}>
                         {ELEMENT_ICONS[enemyElement]} {ELEMENT_NAMES[enemyElement]}
                     </span>
                 )}
                 {combatState.isRespawning && <span className="text-yellow-500 animate-pulse ml-2">寻找敌人...</span>}
             </div>

            {/* Health Bars */}
            <div className="flex justify-between items-center mb-8 relative z-10 mt-4 shrink-0">
                <div className="text-center w-1/3">
                    <div className="text-4xl mb-2">🧙‍♂️</div>
                    <div className="font-bold text-white mb-1 flex justify-center items-center gap-2">
                        你 (Lv.{playerLevel})
                        {playerDefElement !== 'none' && (
                            <span title={`防御属性: ${ELEMENT_NAMES[playerDefElement]}`} className={`text-xs w-4 h-4 rounded-full flex items-center justify-center ${ELEMENT_COLORS[playerDefElement].split(' ')[1]}`}>
                                {ELEMENT_ICONS[playerDefElement]}
                            </span>
                        )}
                        {playerAtkElement !== 'none' && (
                             <span title={`攻击属性: ${ELEMENT_NAMES[playerAtkElement]}`} className={`text-xs w-4 h-4 rounded-full flex items-center justify-center border border-white/30 ${ELEMENT_COLORS[playerAtkElement].split(' ')[1]}`}>
                                ⚔️
                             </span>
                        )}
                    </div>
                    
                    {/* HP Bar */}
                    <div className="w-full bg-gray-900 h-3 rounded-full overflow-hidden mb-1 relative">
                        <div className="bg-green-500 h-full transition-all duration-300" style={{ width: `${(combatState.playerHp / (stats.maxHp || 100)) * 100}%` }}></div>
                        <div className="absolute inset-0 flex items-center justify-center text-[8px] text-white/80 font-mono">{Math.floor(combatState.playerHp)}/{stats.maxHp}</div>
                    </div>
                    {/* MP Bar */}
                    <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden relative mt-1">
                        <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${(combatState.playerMp / (stats.maxMp || 50)) * 100}%` }}></div>
                         <div className="absolute inset-0 flex items-center justify-center text-[8px] text-white/80 font-mono scale-90">{Math.floor(combatState.playerMp)}/{stats.maxMp}</div>
                    </div>
                </div>

                <div className="text-2xl font-bold text-red-500 animate-pulse">VS</div>

                <div className="text-center w-1/3">
                    <div className={`text-4xl mb-2 ${activeEnemy.isBoss ? 'scale-125' : ''} transition-opacity duration-500 ${combatState.isRespawning ? 'opacity-0' : 'opacity-100'}`}>{activeEnemy.isBoss ? '👹' : '👾'}</div>
                    <div className={`font-bold mb-1 flex justify-center items-center gap-2 ${activeEnemy.isBoss ? 'text-red-500' : 'text-white'}`}>
                        {activeEnemy.name}
                        {enemyElement !== 'none' && (
                            <span title={`属性: ${ELEMENT_NAMES[enemyElement]}`} className={`text-xs w-4 h-4 rounded-full flex items-center justify-center ${ELEMENT_COLORS[enemyElement].split(' ')[1]}`}>
                                {ELEMENT_ICONS[enemyElement]}
                            </span>
                        )}
                    </div>
                    <div className="w-full bg-gray-900 h-3 rounded-full overflow-hidden relative">
                         {activeEnemy.isBoss && <div className="absolute inset-0 bg-yellow-500/20 animate-pulse z-10"></div>}
                        <div className="bg-red-500 h-full transition-all duration-300 relative z-0" style={{ width: `${(combatState.enemyHp / activeEnemy.maxHp) * 100}%` }}></div>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">{combatState.enemyHp}/{activeEnemy.maxHp} HP</div>
                </div>
            </div>

            {/* Battle Log */}
            <div className="flex-1 bg-black/40 rounded-lg p-4 overflow-y-auto font-mono text-sm space-y-1 border border-gray-700/50 mb-4 flex flex-col-reverse relative">
                {combatState.logs.slice().reverse().map((log, i) => (
                    <div key={i} className={
                        log.includes('胜利') ? 'text-green-400 font-bold border-t border-gray-700/50 pt-1' : 
                        log.includes('击败') ? 'text-green-400 font-bold border-t border-gray-700/50 pt-1' : 
                        log.includes('失败') ? 'text-red-500 font-bold' : 
                        log.includes('效果拔群') ? 'text-yellow-400 font-bold' :
                        log.includes('收效甚微') ? 'text-gray-500 italic' :
                        log.includes('暴击') ? 'text-orange-400 font-bold' :
                        log.includes('⚠️') ? 'text-red-300 font-bold' :
                        log.includes('⚔️') ? 'text-yellow-200' : 
                        log.includes('✨') ? 'text-blue-300' : 'text-gray-300'
                    }>
                        {log}
                    </div>
                ))}
            </div>

            {/* Action Area */}
            <div className="flex justify-center gap-4 shrink-0 relative z-20">
                <div className="bg-gray-900/80 px-4 py-2 rounded-lg border border-gray-600 text-xs text-gray-400 font-mono">
                    自动战斗中...
                </div>
                <button 
                    onClick={() => setShowInventory(true)}
                    className="w-20 py-2 rounded-xl font-bold text-lg shadow-lg transition-all transform flex items-center justify-center bg-blue-600 hover:bg-blue-500 text-white hover:scale-105 active:scale-95"
                >
                    🎒
                </button>
            </div>
            
             <div className="text-center mt-3">
                 <button 
                    onClick={() => canRetreat && onExitCombat()}
                    disabled={!canRetreat}
                    className={`text-sm font-bold border px-4 py-1 rounded transition-colors ${
                        canRetreat 
                        ? 'text-red-400 hover:text-red-300 border-red-900/50 bg-red-900/20 hover:bg-red-900/40'
                        : 'text-gray-500 border-gray-700 bg-gray-800 cursor-not-allowed'
                    }`}
                >
                    {canRetreat ? '撤退 / 结算奖励' : '🔒 死斗中...'}
                </button>
            </div>
        </div>

        {/* Inventory Overlay */}
        {showInventory && (
             <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center p-6">
                 <div className="bg-gray-800 border border-gray-600 rounded-xl w-full max-w-md max-h-[80%] flex flex-col shadow-2xl">
                     <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                         <h3 className="font-bold text-white">使用物品</h3>
                         <button onClick={() => setShowInventory(false)} className="text-gray-400 hover:text-white">✕</button>
                     </div>
                     <div className="p-4 overflow-y-auto flex-1 space-y-2">
                         {consumables.length === 0 ? (
                             <div className="text-gray-500 text-center py-8">背包里没有药剂。</div>
                         ) : (
                             consumables.map(item => (
                                 <button 
                                    key={item.uniqueId}
                                    onClick={() => { onConsumeItem(item); setShowInventory(false); }}
                                    className="w-full flex items-center justify-between p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors border border-gray-600"
                                 >
                                     <div className="flex items-center gap-3">
                                         <span className="text-2xl">{item.icon}</span>
                                         <div className="text-left">
                                             <div className="font-bold text-gray-200">{item.name}</div>
                                             <div className="text-xs text-gray-400">
                                                 {Object.entries(item.stats).map(([k,v]) => `${STAT_TRANSLATIONS[k] || k}: +${v}`).join(', ')}
                                             </div>
                                         </div>
                                     </div>
                                     <span className="text-xs bg-blue-900 text-blue-300 px-2 py-1 rounded">使用</span>
                                 </button>
                             ))
                         )}
                     </div>
                 </div>
             </div>
        )}
      </div>
    );
  }

  // Zone Selection View
  return (
    <div className="p-6 h-full overflow-y-auto pb-20">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">选择冒险区域</h2>
        <p className="text-gray-400">选择一个区域开始探索。你将自动与怪物战斗，直到撤退或倒下。</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ZONES.map((zone) => {
            const isLocked = playerLevel < zone.minLevel;
            const boss = zone.bossId ? ENEMIES.find(e => e.id === zone.bossId) : null;
            const progress = explorationProgress[zone.id] || 0;
            
            return (
                <div 
                    key={zone.id} 
                    className={`
                        relative border rounded-xl overflow-hidden transition-all group flex flex-col
                        ${isLocked 
                            ? 'bg-gray-800/50 border-gray-700 cursor-not-allowed opacity-70 grayscale' 
                            : 'bg-gray-800 border-gray-700 hover:border-red-500/50 hover:shadow-lg'}
                    `}
                >
                    {isLocked && (
                        <div className="absolute inset-0 bg-black/60 z-10 flex items-center justify-center flex-col pointer-events-none">
                            <span className="text-3xl mb-2">🔒</span>
                            <span className="text-red-500 font-bold uppercase tracking-widest">需要等级 {zone.minLevel}</span>
                        </div>
                    )}
                    
                    <div 
                        onClick={() => !isLocked && onStartAdventure(zone)}
                        className={`cursor-pointer ${!isLocked ? 'group-hover:opacity-90' : ''}`}
                    >
                        <div className="h-28 bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-6xl group-hover:scale-105 transition-transform duration-500 relative">
                            {zone.icon}
                            {!isLocked && (
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-900/50">
                                    <div className="h-full bg-blue-500 transition-all" style={{ width: `${progress}%` }}></div>
                                </div>
                            )}
                        </div>
                        
                        <div className="p-5 pb-0">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-xl text-white">{zone.name}</h3>
                                <div className="flex flex-col items-end">
                                    <div className="bg-gray-900 text-gray-400 text-xs px-2 py-1 rounded mb-1">Lv. {zone.minLevel}+</div>
                                    <div className="text-xs text-blue-400 font-mono">{progress}% 探索</div>
                                </div>
                            </div>
                            <p className="text-sm text-gray-400 mb-4">{zone.description}</p>
                            
                            <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-4 bg-gray-900/50 p-2 rounded">
                            <span className="text-gray-400 uppercase font-bold tracking-wider mr-2">潜在威胁:</span>
                            {zone.enemyIds.map(eid => {
                                const enemy = ENEMIES.find(e => e.id === eid);
                                return enemy ? (
                                    <span key={eid} className="text-red-300 flex items-center gap-1">
                                        {enemy.element && <span>{ELEMENT_ICONS[enemy.element]}</span>}
                                        Lv.{enemy.level} {enemy.name}
                                    </span>
                                ) : null;
                            })}
                            </div>
                            
                            <div className="flex flex-wrap gap-2 text-xs text-gray-500 bg-gray-900/30 p-2 rounded">
                            <span className="text-gray-400 uppercase font-bold tracking-wider mr-2">潜在掉落:</span>
                            {zone.enemyIds.flatMap(eid => ENEMIES.find(e => e.id === eid)?.drops || []).slice(0, 3).map((drop, idx) => (
                                <span key={idx} className="flex items-center gap-1">
                                    <span>{MATERIAL_ICONS[drop.material]}</span>
                                </span>
                            ))}
                            <span className="text-gray-600">...</span>
                            </div>
                        </div>
                    </div>

                    <div className="p-5 pt-4 mt-auto space-y-2">
                        {!isLocked && (
                            <button 
                                onClick={() => onStartAdventure(zone)}
                                className="w-full bg-gray-700 hover:bg-gray-600 border border-gray-600 hover:border-gray-500 text-white font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-2"
                            >
                                <span>⚔️</span> 挂机探索
                            </button>
                        )}
                        
                        {!isLocked && boss && (
                            <button 
                                onClick={() => onStartAdventure(zone, boss.id)}
                                className="w-full bg-red-900/20 hover:bg-red-600 border border-red-900/50 hover:border-red-500 text-red-100 font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-2 relative overflow-hidden group/boss"
                            >
                                <span className="absolute inset-0 bg-red-500/10 group-hover/boss:bg-red-500/0 transition-all"></span>
                                <span>👹</span> 
                                <span className="flex flex-col items-start leading-none">
                                    <span className="text-xs uppercase opacity-75">BOSS 战</span>
                                    <span>{boss.name} <span className="text-xs opacity-75">(Lv.{boss.level})</span></span>
                                </span>
                            </button>
                        )}
                    </div>
                </div>
            )
        })}
      </div>
    </div>
  );
}
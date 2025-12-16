
import React from 'react';
import { Stats, MaterialType } from '../types';
import { MATERIAL_NAMES, MATERIAL_ICONS } from '../constants';

interface PlayerPanelProps {
  level: number;
  exp: number;
  expToNext: number;
  gold: number;
  day: number;
  stats: Stats;
  materials: Partial<Record<MaterialType, number>>;
  statPoints: number;
  onAllocatePoint: (stat: 'strength' | 'agility' | 'intelligence' | 'stamina') => void;
  onClose?: () => void;
}

export function PlayerPanel({ level, exp, expToNext, gold, day, stats, materials, statPoints, onAllocatePoint, onClose }: PlayerPanelProps) {
  
  const formatStatValue = (key: keyof Stats, value: number) => {
    if (['critRate', 'omnivamp'].includes(key)) {
        return `${Math.floor(value * 100)}%`;
    }
    if (key === 'critDamage') {
        // Base is usually 200% (or 175% in some games), here we track bonus
        return `+${Math.floor(value * 100)}%`;
    }
    if (['attackSpeed'].includes(key)) {
        return value.toFixed(2);
    }
    return value;
  };

  const detailedStats: { key: keyof Stats; label: string; icon: string }[] = [
    { key: 'magicPower', label: '法术强度', icon: '🔮' },
    { key: 'magicResist', label: '魔法抗性', icon: '🛡️' },
    { key: 'armorPen', label: '物理穿透', icon: '🏹' },
    { key: 'attackSpeed', label: '攻击速度', icon: '⚔️' },
    { key: 'critRate', label: '暴击几率', icon: '🎯' },
    { key: 'critDamage', label: '暴击伤害', icon: '💥' },
    { key: 'abilityHaste', label: '技能急速', icon: '⏳' },
    { key: 'dodgeRate', label: '闪避几率', icon: '💨' },
    { key: 'omnivamp', label: '全能吸血', icon: '🩸' },
    { key: 'hpRegen', label: '生命回复', icon: '❤️' },
    { key: 'manaRegen', label: '法力回复', icon: '💧' },
  ];

  return (
    <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col h-screen overflow-y-auto text-gray-100 shadow-2xl">
      <div className="p-5 border-b border-gray-700 bg-gray-800 sticky top-0 flex justify-between items-start z-10">
        <div>
            <h1 className="text-2xl font-bold text-yellow-500 tracking-tight leading-none">传奇铁匠</h1>
            <p className="text-gray-400 text-xs uppercase tracking-wider font-semibold mt-1">第 {day} 天</p>
        </div>
        {onClose && (
            <button 
                onClick={onClose}
                className="text-gray-400 hover:text-white bg-gray-700/50 hover:bg-gray-700 p-1.5 rounded-lg transition-colors"
                aria-label="Close Panel"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>
        )}
      </div>

      <div className="p-4 space-y-6">
        {/* Level & Gold */}
        <div className="bg-gray-700/40 p-4 rounded-xl border border-gray-600/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl pointer-events-none">🪙</div>
          <div className="flex justify-between items-center mb-2 relative z-10">
              <span className="font-bold text-lg text-white">Lv. {level}</span>
              <span className="text-yellow-400 font-mono font-bold text-lg flex items-center gap-1">
                {gold} G
              </span>
          </div>
          <div className="w-full bg-gray-900 rounded-full h-2.5 mb-1 overflow-hidden border border-gray-600 relative z-10">
              <div 
                className="bg-gradient-to-r from-blue-500 to-indigo-400 h-full rounded-full transition-all duration-500 ease-out shadow-[0_0_10px_rgba(59,130,246,0.5)]" 
                style={{ width: `${Math.min((exp / expToNext) * 100, 100)}%` }}
              ></div>
          </div>
          <div className="text-xs text-right text-gray-400 font-mono relative z-10">{exp} / {expToNext} XP</div>
        </div>

        {/* Stats */}
        <div>
          <div className="flex justify-between items-center mb-3">
              <h3 className="text-gray-500 uppercase text-[10px] font-bold tracking-widest">基础属性</h3>
              {statPoints > 0 && (
                  <span className="text-xs text-yellow-400 font-bold animate-pulse bg-yellow-900/30 px-2 py-0.5 rounded border border-yellow-700/50">
                      可用点数: {statPoints}
                  </span>
              )}
          </div>
          
          <div className="space-y-2 text-sm">
               {/* Main Attributes */}
               <div className="grid grid-cols-1 gap-2 mb-6">
                  {[
                      { id: 'strength', label: '💪 力量 (攻击)', value: stats.strength, color: 'text-red-400' },
                      { id: 'agility', label: '🦵 敏捷 (暴击/闪避)', value: stats.agility, color: 'text-green-400' },
                      { id: 'intelligence', label: '🧠 智力 (法力/法强)', value: stats.intelligence, color: 'text-blue-400' },
                      { id: 'stamina', label: '❤️ 耐力 (生命/防御)', value: stats.stamina, color: 'text-orange-400' },
                  ].map((attr) => (
                      <div key={attr.id} className="bg-gray-700/30 p-2.5 rounded-lg border border-gray-700/50 flex items-center justify-between group hover:border-gray-600 transition-colors">
                          <span className="text-gray-300 font-medium">{attr.label}</span>
                          <div className="flex items-center gap-3">
                              <span className={`font-mono font-bold text-base ${attr.color}`}>{attr.value}</span>
                              {statPoints > 0 && (
                                  <button 
                                    onClick={() => onAllocatePoint(attr.id as any)}
                                    className="w-6 h-6 flex items-center justify-center bg-yellow-600 hover:bg-yellow-500 text-white rounded text-sm font-bold transition-all shadow-lg active:scale-95"
                                  >
                                      +
                                  </button>
                              )}
                          </div>
                      </div>
                  ))}
               </div>

               <h3 className="text-gray-500 uppercase text-[10px] font-bold tracking-widest mb-3">战斗面板</h3>
               <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-gray-800 p-3 rounded-lg border border-gray-700/50 flex flex-col items-center shadow-sm">
                        <span className="text-[10px] text-gray-400 uppercase font-bold mb-1">生命值</span>
                        <span className="font-mono text-green-400 font-bold text-lg">{stats.hp}<span className="text-gray-500 text-xs">/{stats.maxHp}</span></span>
                    </div>
                    <div className="bg-gray-800 p-3 rounded-lg border border-gray-700/50 flex flex-col items-center shadow-sm">
                        <span className="text-[10px] text-gray-400 uppercase font-bold mb-1">法力值</span>
                        <span className="font-mono text-blue-400 font-bold text-lg">{stats.mp}<span className="text-gray-500 text-xs">/{stats.maxMp}</span></span>
                    </div>
                    <div className="bg-gray-800 p-3 rounded-lg border border-gray-700/50 flex flex-col items-center shadow-sm">
                        <span className="text-[10px] text-gray-400 uppercase font-bold mb-1">攻击力</span>
                        <span className="font-mono text-red-400 font-bold text-lg">{stats.attack}</span>
                    </div>
                    <div className="bg-gray-800 p-3 rounded-lg border border-gray-700/50 flex flex-col items-center shadow-sm">
                        <span className="text-[10px] text-gray-400 uppercase font-bold mb-1">防御力</span>
                        <span className="font-mono text-gray-300 font-bold text-lg">{stats.defense}</span>
                    </div>
               </div>

               {/* Detailed Stats */}
               <div className="bg-gray-800/50 rounded-lg border border-gray-700/50 p-3 space-y-2">
                   {detailedStats.map((ds) => {
                       const val = stats[ds.key] || 0;
                       return (
                           <div key={ds.key} className="flex justify-between items-center text-xs border-b border-gray-700/50 last:border-0 pb-1 last:pb-0">
                               <div className="flex items-center gap-2 text-gray-400">
                                   <span>{ds.icon}</span>
                                   <span>{ds.label}</span>
                               </div>
                               <span className="font-mono text-gray-200 font-bold">
                                   {formatStatValue(ds.key, val)}
                               </span>
                           </div>
                       )
                   })}
               </div>
          </div>
        </div>

        {/* Materials */}
        <div className="flex-1 mt-2">
          <h3 className="text-gray-500 uppercase text-[10px] font-bold mb-3 tracking-widest">材料仓库</h3>
          <div className="grid grid-cols-1 gap-2">
              {Object.entries(materials).map(([key, amount]) => (
                  (amount && amount > 0) ? (
                      <div key={key} className="flex items-center justify-between bg-gray-700/30 p-2.5 rounded-lg border border-gray-700/50 group hover:bg-gray-700/50 transition-colors hover:border-gray-600">
                          <div className="flex items-center gap-3">
                            <span className="text-xl filter drop-shadow-md">{MATERIAL_ICONS[key] || '📦'}</span>
                            <span className="text-sm text-gray-300 group-hover:text-white transition-colors font-medium">{MATERIAL_NAMES[key]}</span>
                          </div>
                          <span className="font-mono text-sm text-gray-400 font-bold group-hover:text-yellow-200">x{amount}</span>
                      </div>
                  ) : null
              ))}
               {Object.values(materials).every(m => !m) && <div className="text-gray-600 text-sm italic text-center py-6 border border-dashed border-gray-700/50 rounded-lg">库存为空</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { EQUIPMENT_DATABASE, MATERIAL_ICONS, QUALITY_COLORS, QUALITY_BG_COLORS, MATERIAL_NAMES, STAT_TRANSLATIONS, SLOT_NAMES, ELEMENT_ICONS, ELEMENT_COLORS } from '../constants';
import { EquipmentBase, MaterialType, Quality } from '../types';

interface CraftingViewProps {
  materials: Partial<Record<MaterialType, number>>;
  onCraft: (blueprint: EquipmentBase) => void;
  gold: number;
}

const CATEGORIES = [
  { id: 'weapon', label: '武器', icon: '⚔️' },
  { id: 'armor', label: '防具', icon: '🛡️' },
  { id: 'accessory', label: '饰品', icon: '💍' },
  { id: 'consumable', label: '药剂', icon: '🧪' }
] as const;

export function CraftingView({ materials, onCraft, gold }: CraftingViewProps) {
  const [selectedType, setSelectedType] = useState<'weapon' | 'armor' | 'accessory' | 'consumable'>('weapon');

  const blueprints = Object.values(EQUIPMENT_DATABASE).filter(item => item.type === selectedType);

  const canCraft = (blueprint: EquipmentBase) => {
    if (gold < blueprint.basePrice * 0.1) return false; // Crafting cost
    for (const [mat, amount] of Object.entries(blueprint.requires)) {
      if ((materials[mat as MaterialType] || 0) < (amount || 0)) {
        return false;
      }
    }
    return true;
  };

  return (
    <div className="p-4 md:p-6 h-full flex flex-col">
      {/* Category Tabs */}
      <div className="grid grid-cols-4 gap-2 mb-6 bg-gray-800/50 p-1.5 rounded-xl border border-gray-700/50 shrink-0">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedType(cat.id)}
            className={`
              relative flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 py-2 rounded-lg font-bold text-xs md:text-sm transition-all duration-300
              ${selectedType === cat.id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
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
        {blueprints.length === 0 ? (
            <div className="col-span-full text-center py-10 text-gray-500 italic">
                暂时没有该类别的蓝图。
            </div>
        ) : blueprints.map((item) => {
          const craftable = canCraft(item);
          return (
            <div
              key={item.id}
              className={`relative bg-gray-800 border rounded-xl p-4 transition-all flex flex-col ${
                craftable 
                  ? 'border-gray-600 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10' 
                  : 'border-gray-800 opacity-60 grayscale-[0.5]'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl bg-gray-700 shrink-0 relative`}>
                        {item.icon}
                        {item.element && item.element !== 'none' && (
                             <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center shadow-md border border-gray-700 text-xs ${ELEMENT_COLORS[item.element].split(' ')[1]}`}>
                                {ELEMENT_ICONS[item.element]}
                             </div>
                        )}
                    </div>
                    {item.slot && (
                         <div className="flex flex-col">
                            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider leading-none mb-1">部位</span>
                            <span className="text-[10px] bg-gray-700 text-gray-300 px-1.5 py-0.5 rounded border border-gray-600 text-center">
                                {SLOT_NAMES[item.slot]}
                            </span>
                         </div>
                    )}
                </div>

                <div className="flex flex-col items-end">
                   <span className="text-xs text-gray-500">基础经验</span>
                   <span className="text-blue-400 text-sm font-bold">+{item.baseExp}</span>
                </div>
              </div>
              
              <h3 className="font-bold text-lg text-gray-100 mb-1">{item.name}</h3>
              <p className="text-xs text-gray-400 mb-4 h-8 line-clamp-2">{item.description}</p>

              {/* Stats Preview */}
              <div className="mb-4">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                      {item.type === 'consumable' ? '效果' : '基础属性'}
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 bg-black/20 p-2 rounded text-xs">
                    {Object.entries(item.stats).map(([k, v]) => (
                        <div key={k} className="flex justify-between items-center text-gray-300">
                            <span className="opacity-70">{STAT_TRANSLATIONS[k] || k}</span>
                            <span className="font-mono text-white">+{v}</span>
                        </div>
                    ))}
                  </div>
              </div>

              <div className="bg-gray-900/50 rounded-lg p-3 mb-4 space-y-2 mt-auto">
                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">需求</div>
                {Object.entries(item.requires).map(([mat, amt]) => {
                  const has = materials[mat as MaterialType] || 0;
                  return (
                    <div key={mat} className="flex justify-between text-sm">
                      <span className="flex items-center gap-2 text-gray-300">
                        <span>{MATERIAL_ICONS[mat]}</span>
                        {MATERIAL_NAMES[mat]}
                      </span>
                      <span className={has >= (amt as number) ? 'text-green-400' : 'text-red-400'}>
                        {has} / {amt}
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                disabled={!craftable}
                onClick={() => onCraft(item)}
                className={`w-full py-2 rounded-lg font-bold text-sm transition-all active:scale-95 ${
                  craftable
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-900/20'
                    : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                {craftable ? (item.type === 'consumable' ? '炼制药剂' : '打造物品') : '资源不足'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
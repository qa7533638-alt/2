import React from 'react';
import { CraftedItem, EquipmentSlot } from '../types';
import { QUALITY_COLORS, QUALITY_BG_COLORS, QUALITY_NAMES, STAT_TRANSLATIONS, SLOT_NAMES, ELEMENT_ICONS, ELEMENT_COLORS } from '../constants';

interface InventoryViewProps {
  inventory: CraftedItem[];
  equipped: Partial<Record<EquipmentSlot, CraftedItem>>;
  onEquip: (item: CraftedItem) => void;
  onSell: (item: CraftedItem) => void;
}

const EQUIPMENT_SLOTS: EquipmentSlot[] = [
    'head', 'necklace', 
    'chest', 'offHand', 
    'mainHand', 'offHand',
    'hands', 'ring',
    'legs', 'feet', 'belt', 
    'earring' 
];

// Organized layout
const SLOTS_LAYOUT = [
    { id: 'head', icon: '⛑️' },
    { id: 'necklace', icon: '📿' },
    { id: 'earring', icon: '👂' },
    { id: 'chest', icon: '🥋' },
    { id: 'mainHand', icon: '⚔️' },
    { id: 'offHand', icon: '🛡️' },
    { id: 'hands', icon: '🧤' },
    { id: 'belt', icon: '🛑' },
    { id: 'legs', icon: '🦵' },
    { id: 'feet', icon: '👢' },
    { id: 'ring', icon: '💍' },
];

const getItemStyles = (quality: string) => {
  return `${QUALITY_BG_COLORS[quality as keyof typeof QUALITY_BG_COLORS]} ${QUALITY_COLORS[quality as keyof typeof QUALITY_COLORS]}`;
};

const EmptySlot = ({ slot, icon }: { slot: string; icon: string }) => (
  <div className="aspect-square bg-gray-800/30 border border-dashed border-gray-700 rounded-xl flex flex-col items-center justify-center text-gray-600 gap-1 hover:bg-gray-800/50 transition-colors">
    <span className="text-2xl opacity-40">{icon}</span>
    <span className="text-[10px] font-bold uppercase tracking-wider">{SLOT_NAMES[slot as EquipmentSlot]}</span>
  </div>
);

const EquippedItem = ({ item, slot }: { item: CraftedItem; slot: string }) => (
  <div className={`relative aspect-square border-2 rounded-xl p-1 flex flex-col items-center justify-between transition-all ${getItemStyles(item.quality)} group cursor-default shadow-md overflow-hidden`}>
      {/* Slot Name moved to top flow to avoid overlap */}
      <div className="w-full text-center flex justify-center items-center relative">
          <span className="text-[9px] font-bold uppercase bg-black/20 px-1.5 py-0.5 rounded text-white/70 inline-block leading-none transform scale-90">{SLOT_NAMES[slot as EquipmentSlot]}</span>
          {item.element && item.element !== 'none' && (
              <div className={`absolute right-0 top-0 text-[10px] w-4 h-4 rounded-full flex items-center justify-center shadow-sm ${ELEMENT_COLORS[item.element].split(' ')[1]}`}>
                  {ELEMENT_ICONS[item.element]}
              </div>
          )}
      </div>
      
      {/* Icon centered in remaining space */}
      <div className="flex-1 flex items-center justify-center -mt-1">
          <div className="text-3xl filter drop-shadow-lg transform group-hover:scale-110 transition-transform">{item.icon}</div>
      </div>
      
      {/* Item Name at bottom */}
      <div className="text-center w-full">
          <div className="font-bold text-[10px] truncate px-1 bg-black/20 rounded py-0.5">{item.name}</div>
      </div>
      
      {/* Hover Stats Overlay */}
      <div className="absolute inset-0 bg-gray-900/95 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-xs text-gray-300 z-10 pointer-events-none border border-gray-600">
          {Object.entries(item.stats).slice(0, 3).map(([k, v]) => (
              <div key={k} className="flex justify-between w-full">
                  <span className="text-gray-400 scale-90 origin-left">{STAT_TRANSLATIONS[k] || k}</span>
                  <span className="text-white font-mono">+{v}</span>
              </div>
          ))}
           {Object.keys(item.stats).length > 3 && <span className="text-[9px] text-gray-500">...</span>}
      </div>
  </div>
);

export function InventoryView({ inventory, equipped, onEquip, onSell }: InventoryViewProps) {
  return (
    <div className="p-6 h-full overflow-y-auto pb-20">
      {/* Equipped Section */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>🛡️</span> 当前装备
        </h2>
        <div className="grid grid-cols-5 md:grid-cols-6 lg:grid-cols-6 gap-3 max-w-4xl mx-auto bg-gray-800/50 p-4 rounded-2xl border border-gray-700/50">
            {SLOTS_LAYOUT.map((slotInfo) => {
                const item = equipped[slotInfo.id as EquipmentSlot];
                return item 
                    ? <EquippedItem key={slotInfo.id} item={item} slot={slotInfo.id} /> 
                    : <EmptySlot key={slotInfo.id} slot={slotInfo.id} icon={slotInfo.icon} />;
            })}
        </div>
      </div>

      {/* Inventory Section */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>🎒</span> 背包 ({inventory.length} 物品)
        </h2>
        
        {inventory.length === 0 ? (
            <div className="text-center py-12 bg-gray-800/50 rounded-xl border border-dashed border-gray-700 text-gray-500">
                背包是空的。去打造点什么吧！
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {inventory.map((item) => (
                    <div key={item.uniqueId} className={`flex flex-col gap-2 p-3 rounded-lg border bg-gray-800 transition-all hover:bg-gray-750 ${QUALITY_BG_COLORS[item.quality]}`}>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 flex items-center justify-center text-2xl bg-black/20 rounded-md shrink-0 relative">
                                {item.icon}
                                {item.element && item.element !== 'none' && (
                                    <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center shadow-md border border-gray-700 text-xs ${ELEMENT_COLORS[item.element].split(' ')[1]}`}>
                                        {ELEMENT_ICONS[item.element]}
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <h4 className={`font-bold text-sm truncate ${QUALITY_COLORS[item.quality]}`}>{item.name}</h4>
                                    {item.type === 'consumable' && <span className="text-[10px] bg-purple-900/50 text-purple-300 px-1 rounded">药剂</span>}
                                    {item.slot && <span className="text-[10px] bg-gray-700 text-gray-300 px-1 rounded border border-gray-600">{SLOT_NAMES[item.slot]}</span>}
                                </div>
                                <span className="text-[10px] uppercase tracking-wider opacity-70 border border-current px-1 rounded">{QUALITY_NAMES[item.quality]}</span>
                            </div>
                        </div>

                        {/* Detailed Stats Grid */}
                        <div className="grid grid-cols-2 gap-x-2 gap-y-1 bg-black/20 p-2 rounded text-xs">
                             {Object.entries(item.stats).map(([k, v]) => (
                                <div key={k} className="flex justify-between items-center text-gray-300">
                                    <span className="opacity-70">{STAT_TRANSLATIONS[k] || k}</span>
                                    <span className="font-mono text-white">+{v}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-2 mt-auto">
                            {item.type !== 'consumable' && (
                                <button 
                                    onClick={() => onEquip(item)}
                                    className="flex-1 py-1.5 bg-gray-900 hover:bg-blue-600 text-gray-300 hover:text-white text-xs rounded transition-colors"
                                >
                                    装备
                                </button>
                            )}
                            <button 
                                onClick={() => onSell(item)}
                                className="flex-1 py-1.5 bg-gray-900 hover:bg-red-600 text-gray-300 hover:text-white text-xs rounded transition-colors flex items-center justify-center gap-1"
                            >
                                <span>💰</span> {Math.floor(item.basePrice * 0.5)}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
}
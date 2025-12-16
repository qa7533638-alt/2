import React from 'react';
import { GameOrder, CraftedItem, Quality } from '../types';
import { QUALITY_COLORS, QUALITY_NAMES } from '../constants';

interface OrdersViewProps {
  orders: GameOrder[];
  inventory: CraftedItem[];
  onFulfill: (orderId: string, itemId: string) => void;
}

export function OrdersView({ orders, inventory, onFulfill }: OrdersViewProps) {
  const getMatchingItems = (order: GameOrder) => {
    return inventory.filter(item => 
        item.id === order.equipmentId && 
        isQualitySufficient(item.quality, order.requiredQuality)
    );
  };

  const isQualitySufficient = (itemQ: Quality, reqQ: Quality) => {
    const ranks = ['white', 'green', 'blue', 'purple', 'orange'];
    return ranks.indexOf(itemQ) >= ranks.indexOf(reqQ);
  };

  return (
    <div className="p-6 h-full overflow-y-auto pb-20">
       <div className="mb-6">
        <h2 className="text-xl font-bold text-white mb-2">委托板</h2>
        <p className="text-gray-400 text-sm">完成村民的订单以赚取金币和声望。</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {orders.map((order) => {
            const matchingItems = getMatchingItems(order);
            const canFulfill = matchingItems.length > 0;

            return (
                <div key={order.id} className="bg-gray-800 border border-gray-700 p-5 rounded-xl shadow-sm relative overflow-hidden group hover:border-gray-600 transition-all">
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center text-2xl border-2 border-gray-600">
                                {order.npc.avatar}
                            </div>
                            <div>
                                <div className="font-bold text-gray-200">{order.npc.name}</div>
                                <div className="text-xs text-gray-500 uppercase">{order.npc.type}</div>
                            </div>
                        </div>
                        <div className="text-right">
                             <div className="text-xs text-gray-500 mb-1">奖励</div>
                             <div className="font-bold text-yellow-400 text-lg">💰 {order.price}</div>
                             <div className="text-xs text-blue-400">+{order.exp} XP</div>
                        </div>
                    </div>

                    <div className="bg-gray-900/50 p-3 rounded-lg mb-4 text-sm text-gray-300 italic border-l-2 border-gray-600">
                        "{order.message}"
                    </div>

                    <div className="flex items-center justify-between text-sm mb-4">
                        <span className="text-gray-400">需求：</span>
                        <div className={`font-medium ${QUALITY_COLORS[order.requiredQuality]}`}>
                            {order.requiredQuality !== 'white' && <span>{QUALITY_NAMES[order.requiredQuality]} </span>}
                            {/* We need the name of the equipment ID here, but let's just use ID for now or lookup if we had the DB passed in */}
                             物品
                        </div>
                    </div>

                    {canFulfill ? (
                        <div className="space-y-2">
                            <div className="text-xs text-green-400 font-bold uppercase tracking-wider mb-2">可用物品：</div>
                            {matchingItems.slice(0, 2).map(item => (
                                <button
                                    key={item.uniqueId}
                                    onClick={() => onFulfill(order.id, item.uniqueId)}
                                    className="w-full flex items-center justify-between p-2 bg-green-900/20 hover:bg-green-900/40 border border-green-900/50 rounded transition-colors text-sm"
                                >
                                    <span className={`${QUALITY_COLORS[item.quality]}`}>{item.name}</span>
                                    <span className="text-xs text-gray-400">交付 ➤</span>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="p-2 bg-red-900/10 border border-red-900/20 rounded text-center text-red-400 text-sm">
                            缺少所需物品
                        </div>
                    )}
                </div>
            );
        })}
        {orders.length === 0 && (
            <div className="col-span-full py-12 text-center text-gray-500">
                今天没有订单。明天再来看看吧！
            </div>
        )}
      </div>
    </div>
  );
}
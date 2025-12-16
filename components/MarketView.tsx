import React, { useState } from 'react';
import { MERCHANTS, BUYER_NPCS, MATERIAL_ICONS, MATERIAL_NAMES, EQUIPMENT_DATABASE, QUALITY_COLORS, QUALITY_BG_COLORS } from '../constants';
import { MaterialMerchant, MaterialType, MarketTrend, MarketEvent, BuyerOffer, CraftedItem } from '../types';

interface MarketViewProps {
  gold: number;
  marketPrices: MarketTrend;
  currentEvent: MarketEvent;
  buyerOffers: BuyerOffer[];
  inventory: CraftedItem[];
  merchantStocks: Record<string, Record<string, number>>;
  onBuy: (merchantId: string, itemKey: string, price: number, isEquipment?: boolean) => void;
  onSellToNpc: (offerId: string, itemUniqueId: string, price: number) => void;
}

export function MarketView({ gold, marketPrices, currentEvent, buyerOffers, inventory, merchantStocks, onBuy, onSellToNpc }: MarketViewProps) {
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy');

  // Helper to calculate profit for a specific item based on current material prices
  const calculateItemValue = (item: CraftedItem, multiplier: number) => {
    // 1. Calculate raw material cost at CURRENT market prices
    let currentMaterialCost = 0;
    Object.entries(item.requires).forEach(([mat, amount]) => {
        const price = marketPrices[mat as MaterialType] || 10;
        currentMaterialCost += price * (amount as number);
    });

    // 2. Apply multiplier
    return Math.floor(currentMaterialCost * multiplier);
  };

  return (
    <div className="p-6 h-full flex flex-col overflow-hidden">
      {/* Market News Header */}
      <div className="shrink-0 mb-6 bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 p-4 rounded-xl shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl">📰</div>
        <div className="relative z-10">
            <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">今日行情</span>
                <span className="text-xs text-gray-500">金币: <span className="text-yellow-400 font-mono text-base">{gold}</span></span>
            </div>
            <h2 className={`text-xl font-bold ${currentEvent.id === 'normal' ? 'text-white' : 'text-yellow-300'}`}>
                {currentEvent.title}
            </h2>
            <p className="text-sm text-gray-400 mt-1">{currentEvent.description}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 shrink-0">
          <button 
            onClick={() => setActiveTab('buy')}
            className={`flex-1 py-2 rounded-lg font-bold transition-all ${activeTab === 'buy' ? 'bg-yellow-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            购买货物
          </button>
          <button 
            onClick={() => setActiveTab('sell')}
            className={`flex-1 py-2 rounded-lg font-bold transition-all ${activeTab === 'sell' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            出售装备 (收购商)
          </button>
      </div>

      <div className="flex-1 overflow-y-auto pb-20">
        {activeTab === 'buy' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {Object.values(MERCHANTS).map((merchant) => (
                <div key={merchant.id} className="bg-gray-800 border border-gray-700 rounded-xl p-5">
                    <div className="flex items-center gap-4 mb-4 border-b border-gray-700 pb-4">
                    <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center text-3xl border border-gray-600">
                        {merchant.avatar}
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-white">{merchant.name}</h3>
                        <p className="text-sm text-gray-400">{merchant.description}</p>
                        <p className="text-xs text-yellow-500 mt-1">每日库存有限</p>
                    </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-xs font-bold text-gray-500 uppercase">材料</h4>
                        {merchant.materials.map((mat) => {
                            const currentPrice = marketPrices[mat] || merchant.basePrices[mat].min;
                            const stock = merchantStocks[merchant.id]?.[mat] ?? 0;
                            const canAfford = gold >= currentPrice;
                            const hasStock = stock > 0;
                            
                            const baseAvg = (merchant.basePrices[mat].min + merchant.basePrices[mat].max) / 2;
                            const priceTrend = currentPrice > baseAvg * 1.2 ? 'text-red-400' : currentPrice < baseAvg * 0.8 ? 'text-green-400' : 'text-yellow-400';
                            const trendArrow = currentPrice > baseAvg * 1.2 ? '▲' : currentPrice < baseAvg * 0.8 ? '▼' : '';
                            
                            return (
                            <div key={mat} className="flex items-center justify-between bg-gray-900/50 p-3 rounded-lg group hover:bg-gray-900 transition-colors">
                                <div className="flex items-center gap-3">
                                <span className="text-2xl">{MATERIAL_ICONS[mat]}</span>
                                <div className="flex flex-col">
                                    <span className="font-medium text-gray-200">{MATERIAL_NAMES[mat]}</span>
                                    <span className={`text-xs ${hasStock ? 'text-gray-500' : 'text-red-500 font-bold'}`}>
                                        库存: {stock}
                                    </span>
                                </div>
                                </div>
                                
                                <button
                                onClick={() => onBuy(merchant.id, mat, currentPrice, false)}
                                disabled={!canAfford || !hasStock}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all active:scale-95 ${
                                    canAfford && hasStock
                                    ? 'bg-gray-700 text-white hover:bg-green-600 hover:text-white'
                                    : 'bg-gray-800 text-gray-600 cursor-not-allowed opacity-50'
                                }`}
                                >
                                <span className={priceTrend}>{trendArrow} 💰 {currentPrice}</span>
                                </button>
                            </div>
                            );
                        })}

                        {merchant.equipment && merchant.equipment.length > 0 && (
                            <>
                                <h4 className="text-xs font-bold text-gray-500 uppercase mt-4">装备 (基础)</h4>
                                {merchant.equipment.map((eqId) => {
                                    const item = EQUIPMENT_DATABASE[eqId];
                                    if (!item) return null;
                                    const price = item.basePrice * 1.2; // 20% markup for finished goods
                                    const canAfford = gold >= price;

                                    return (
                                        <div key={eqId} className={`flex items-center justify-between bg-gray-900/50 p-3 rounded-lg group hover:bg-gray-900 transition-colors border border-transparent hover:border-gray-600`}>
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{item.icon}</span>
                                                <div className="flex flex-col">
                                                    <span className={`font-medium text-sm ${QUALITY_COLORS[item.quality]}`}>{item.name}</span>
                                                    <span className="text-xs text-gray-500 line-clamp-1">{item.description}</span>
                                                </div>
                                            </div>
                                            
                                            <button
                                                onClick={() => onBuy(merchant.id, eqId, price, true)}
                                                disabled={!canAfford}
                                                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                                                    canAfford
                                                    ? 'bg-blue-900/30 text-blue-300 hover:bg-blue-600 hover:text-white border border-blue-800'
                                                    : 'bg-gray-800 text-gray-600 cursor-not-allowed opacity-50'
                                                }`}
                                            >
                                                💰 {Math.floor(price)}
                                            </button>
                                        </div>
                                    );
                                })}
                            </>
                        )}
                    </div>
                </div>
                ))}
            </div>
        ) : (
            <div className="space-y-4">
                {buyerOffers.length === 0 && (
                    <div className="text-center text-gray-500 py-10 bg-gray-800/50 rounded-xl border border-dashed border-gray-700">
                        今日没有收购商前来。
                    </div>
                )}
                
                {buyerOffers.map(offer => {
                    const buyer = BUYER_NPCS[offer.buyerId];
                    // Filter inventory for matching items
                    const eligibleItems = inventory.filter(item => {
                        if (offer.wantedSpecificId && item.id !== offer.wantedSpecificId) return false;
                        if (offer.wantedType !== 'any' && item.type !== offer.wantedType) return false;
                        return true;
                    });

                    return (
                        <div key={offer.id} className="bg-gray-800 border border-gray-700 rounded-xl p-5 relative overflow-hidden">
                             <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-blue-900/30 rounded-full flex items-center justify-center text-3xl border border-blue-500/30">
                                        {buyer.avatar}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-lg text-white">{buyer.name}</h3>
                                            <span className="bg-blue-900 text-blue-300 text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-wider">收购</span>
                                        </div>
                                        <p className="text-sm text-gray-300 italic">"{offer.description}"</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">需求数量</div>
                                    <div className="text-2xl font-mono font-bold text-white">{offer.currentQuantity} / {offer.quantityNeeded}</div>
                                </div>
                             </div>

                             <div className="bg-gray-900/50 rounded-lg p-3">
                                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex justify-between">
                                    <span>符合条件的库存物品</span>
                                    <span>收购价 (原材料成本 x {offer.priceMultiplier.toFixed(1)})</span>
                                </div>
                                
                                {eligibleItems.length === 0 ? (
                                    <div className="text-sm text-gray-500 text-center py-2">你没有符合要求的物品</div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto pr-2">
                                        {eligibleItems.map(item => {
                                            const sellPrice = calculateItemValue(item, offer.priceMultiplier);
                                            return (
                                                <div key={item.uniqueId} className="flex items-center justify-between bg-gray-800 p-2 rounded border border-gray-700">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xl">{item.icon}</span>
                                                        <div>
                                                            <div className={`text-sm font-bold ${QUALITY_COLORS[item.quality]}`}>{item.name}</div>
                                                            <div className="text-[10px] text-gray-500">成本: {Math.floor(sellPrice / offer.priceMultiplier)}</div>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        onClick={() => onSellToNpc(offer.id, item.uniqueId, sellPrice)}
                                                        className="bg-green-700 hover:bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded flex items-center gap-1 transition-colors"
                                                    >
                                                        <span>卖出</span>
                                                        <span className="text-yellow-300">💰 {sellPrice}</span>
                                                    </button>
                                                </div>
                                            )
                                        })}
                                    </div>
                                )}
                             </div>
                        </div>
                    );
                })}
            </div>
        )}
      </div>
    </div>
  );
}
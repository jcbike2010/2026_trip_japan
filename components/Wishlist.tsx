
import React, { useState, useMemo } from 'react';
import { AppState, WishlistItem, WishlistLocation, ItineraryDay } from '../types';
import { 
  Plus, Trash2, CheckCircle, Circle, MapPin, Tag, TrendingDown, 
  Store, Utensils, Search, Zap, Heart, Flag, AlertTriangle, Sparkles, Map
} from 'lucide-react';

interface WishlistProps {
  data: AppState;
  onUpdate: (items: WishlistItem[], locations: WishlistLocation[]) => void;
}

const Wishlist: React.FC<WishlistProps> = ({ data, onUpdate }) => {
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [selectedLocationId, setSelectedLocationId] = useState('default');
  const [newLocationName, setNewLocationName] = useState('');
  const [isAddingLocation, setIsAddingLocation] = useState(false);

  // 刪除確認相關狀態
  const [itemToDelete, setItemToDelete] = useState<WishlistItem | null>(null);
  const [locationToDelete, setLocationToDelete] = useState<WishlistLocation | null>(null);

  // 從行程中提取所有願望目標
  const itineraryTargets = useMemo(() => {
    const targets: { name: string; locationName: string; activityTitle: string }[] = [];
    data.itineraryDays?.forEach(day => {
      day.activities.forEach(activity => {
        if (activity.wishlist && activity.wishlist.length > 0) {
          activity.wishlist.forEach(item => {
            // 避免重複加入同一個名稱的目標（如果多個地點都有提的話）
            if (!targets.find(t => t.name === item)) {
              targets.push({ 
                name: item, 
                locationName: activity.title,
                activityTitle: activity.title 
              });
            }
          });
        }
      });
    });
    return targets;
  }, [data.itineraryDays]);

  // 篩選出尚未加入正式清單的行程目標
  const pendingItineraryTargets = useMemo(() => {
    return itineraryTargets.filter(target => 
      !data.wishlistItems.some(item => item.name.toLowerCase().trim() === target.name.toLowerCase().trim())
    );
  }, [itineraryTargets, data.wishlistItems]);

  const addItem = (name?: string) => {
    const targetName = name || newItemName;
    if (!targetName.trim()) return;
    
    const item: WishlistItem = {
      id: Date.now().toString(),
      name: targetName.trim(),
      price: !name && newItemPrice ? parseFloat(newItemPrice) : undefined,
      isCompleted: false,
      locationId: selectedLocationId,
    };
    onUpdate([...data.wishlistItems, item], data.wishlistLocations);
    if (!name) {
      setNewItemName('');
      setNewItemPrice('');
    }
  };

  const addLocation = () => {
    if (!newLocationName.trim()) return;
    const location: WishlistLocation = {
      id: Date.now().toString(),
      name: newLocationName.trim(),
    };
    onUpdate(data.wishlistItems, [...data.wishlistLocations, location]);
    setNewLocationName('');
    setIsAddingLocation(false);
    setSelectedLocationId(location.id);
  };

  const toggleItem = (id: string) => {
    const updated = data.wishlistItems.map(item => 
      item.id === id ? { ...item, isCompleted: !item.isCompleted } : item
    );
    onUpdate(updated, data.wishlistLocations);
  };

  const confirmRemoveItem = () => {
    if (!itemToDelete) return;
    const updated = data.wishlistItems.filter(item => item.id !== itemToDelete.id);
    onUpdate(updated, data.wishlistLocations);
    setItemToDelete(null);
  };

  const confirmRemoveLocation = () => {
    if (!locationToDelete || locationToDelete.id === 'default') return;
    const updatedLocs = data.wishlistLocations.filter(l => l.id !== locationToDelete.id);
    const updatedItems = data.wishlistItems.map(item => 
      item.locationId === locationToDelete.id ? { ...item, locationId: 'default' } : item
    );
    onUpdate(updatedItems, updatedLocs);
    if (selectedLocationId === locationToDelete.id) setSelectedLocationId('default');
    setLocationToDelete(null);
  };

  const priceComparison = useMemo(() => {
    const comparison: Record<string, { minPrice: number; locations: string[] }> = {};
    
    data.wishlistItems.forEach(item => {
      if (item.price === undefined || item.price === null) return;
      const name = item.name.toLowerCase().trim();
      if (!comparison[name]) {
        comparison[name] = { minPrice: item.price, locations: [item.locationId] };
      } else {
        if (item.price < comparison[name].minPrice) {
          comparison[name].minPrice = item.price;
        }
        if (!comparison[name].locations.includes(item.locationId)) {
          comparison[name].locations.push(item.locationId);
        }
      }
    });
    return comparison;
  }, [data.wishlistItems]);

  return (
    <div className="space-y-6 animate-fade-in pb-24">
      {/* 項目刪除確認彈窗 */}
      {itemToDelete && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setItemToDelete(null)}></div>
          <div className="bg-white rounded-[2rem] p-8 w-full max-w-sm relative z-10 shadow-2xl animate-scale-in border border-slate-100 text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6 mx-auto"><AlertTriangle size={32} /></div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">確認刪除清單項目？</h3>
            <p className="text-sm text-slate-500 mb-8 font-medium italic">「{itemToDelete.name}」</p>
            <div className="flex gap-3 w-full">
              <button onClick={() => setItemToDelete(null)} className="flex-1 py-4 rounded-2xl bg-slate-50 text-slate-500 font-bold">取消</button>
              <button onClick={confirmRemoveItem} className="flex-1 py-4 rounded-2xl bg-red-500 text-white font-bold">刪除</button>
            </div>
          </div>
        </div>
      )}

      {/* 地點刪除確認彈窗 */}
      {locationToDelete && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setLocationToDelete(null)}></div>
          <div className="bg-white rounded-[2rem] p-8 w-full max-w-sm relative z-10 shadow-2xl animate-scale-in border border-slate-100 text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6 mx-auto"><AlertTriangle size={32} /></div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">確認刪除此地點/類別？</h3>
            <p className="text-sm text-slate-500 mb-8 font-medium">
              刪除「{locationToDelete.name}」後，其下的所有項目將會被移至<span className="text-slate-800 font-bold">「一般/未分類」</span>。
            </p>
            <div className="flex gap-3 w-full">
              <button onClick={() => setLocationToDelete(null)} className="flex-1 py-4 rounded-2xl bg-slate-50 text-slate-500 font-bold">取消</button>
              <button onClick={confirmRemoveLocation} className="flex-1 py-4 rounded-2xl bg-red-500 text-white font-bold">確認刪除</button>
            </div>
          </div>
        </div>
      )}

      {/* 智慧發現區塊：行程目標 */}
      {pendingItineraryTargets.length > 0 && (
        <div className="bg-emerald-50/50 rounded-[2.5rem] p-6 border border-emerald-100 shadow-sm animate-fade-in">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
              <Sparkles size={16} />
            </div>
            <div>
              <h3 className="text-xs font-black text-emerald-800 uppercase tracking-widest">行程願望自動發現</h3>
              <p className="text-[10px] text-emerald-600/70">偵測到行程規劃中提到的購買目標</p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {pendingItineraryTargets.map((target, idx) => (
              <button 
                key={idx}
                onClick={() => addItem(target.name)}
                className="group flex items-center gap-2 bg-white border border-emerald-100 px-3 py-2 rounded-xl hover:border-emerald-500 transition-all shadow-sm active:scale-95"
              >
                <div className="flex flex-col items-start">
                  <span className="text-xs font-bold text-slate-700">{target.name}</span>
                  <span className="text-[8px] text-slate-400">@ {target.locationName}</span>
                </div>
                <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                  <Plus size={10} />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 新增工具欄 */}
      <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Heart className="text-emerald-500" size={24} /> 口袋清單
          </h2>
          <button 
            onClick={() => setIsAddingLocation(!isAddingLocation)}
            className="text-[10px] font-black tracking-widest uppercase text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-all"
          >
            {isAddingLocation ? '取消' : '+ 地點/類別'}
          </button>
        </div>

        {isAddingLocation ? (
          <div className="flex gap-2 animate-scale-in">
            <input 
              type="text" 
              value={newLocationName} 
              onChange={(e) => setNewLocationName(e.target.value)} 
              placeholder="地點名稱 (如: 錦市場、大國藥妝...)" 
              className="flex-1 bg-slate-50 border-none rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button onClick={addLocation} className="bg-indigo-600 text-white px-6 rounded-2xl font-bold">新增</button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1">口袋收藏、想吃或想去的地方...</label>
                <input 
                  type="text" 
                  value={newItemName} 
                  onChange={(e) => setNewItemName(e.target.value)} 
                  placeholder="EX: 護唇膏, 拉麵, 八坂神社..." 
                  className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1">比價金額 (日幣/可不填)</label>
                <input 
                  type="text" 
                  inputMode="numeric"
                  value={newItemPrice} 
                  onChange={(e) => setNewItemPrice(e.target.value.replace(/\D/g, ''))} 
                  placeholder="¥ 不比價則不填" 
                  className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-mono outline-none" 
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.wishlistLocations.map(loc => (
                <button 
                  key={loc.id} 
                  onClick={() => setSelectedLocationId(loc.id)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-bold transition-all border ${
                    selectedLocationId === loc.id 
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-100' 
                    : 'bg-white border-slate-100 text-slate-400 hover:border-emerald-200'
                  }`}
                >
                  {loc.name}
                </button>
              ))}
            </div>
            <button onClick={() => addItem()} className="w-full bg-slate-800 text-white font-bold py-4 rounded-2xl hover:bg-black transition-all flex items-center justify-center gap-2 shadow-xl shadow-slate-200">
              <Plus size={18} /> 加入清單
            </button>
          </div>
        )}
      </div>

      {/* 清單顯示區域 */}
      <div className="space-y-8">
        {data.wishlistLocations.map(loc => {
          const items = data.wishlistItems.filter(i => i.locationId === loc.id);
          if (items.length === 0 && loc.id === 'default') return null;

          return (
            <div key={loc.id} className="space-y-3">
              <div className="flex items-center justify-between px-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                    {loc.name.includes('吃') || loc.name.includes('餐') ? <Utensils size={14}/> : <MapPin size={14}/>}
                  </div>
                  <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">{loc.name}</h3>
                </div>
                {loc.id !== 'default' && (
                  <button onClick={() => setLocationToDelete(loc)} className="text-slate-300 hover:text-red-400 p-1 transition-colors"><Trash2 size={14} /></button>
                )}
              </div>

              <div className="space-y-2">
                {items.length === 0 ? (
                  <div className="bg-white/50 border border-dashed border-slate-200 rounded-3xl p-6 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                    尚無項目
                  </div>
                ) : (
                  items.map(item => {
                    const hasPrice = item.price !== undefined && item.price !== null;
                    const comparison = hasPrice ? priceComparison[item.name.toLowerCase().trim()] : null;
                    const isBestPrice = hasPrice && comparison && item.price! <= (comparison as any).minPrice && (comparison as any).locations.length > 1;
                    const hasOtherPrices = hasPrice && comparison && (comparison as any).locations.length > 1;
                    
                    // 檢查是否源自行程
                    const fromItinerary = itineraryTargets.find(t => t.name.toLowerCase().trim() === item.name.toLowerCase().trim());

                    return (
                      <div key={item.id} className={`bg-white rounded-3xl border transition-all p-4 flex items-center justify-between group ${item.isCompleted ? 'opacity-50 border-transparent bg-slate-50' : isBestPrice ? 'border-emerald-400 bg-emerald-50/30 shadow-lg shadow-emerald-50' : 'border-slate-50 shadow-sm'}`}>
                        <div className="flex items-center gap-4 flex-1">
                          <button onClick={() => toggleItem(item.id)} className={`transition-colors ${item.isCompleted ? 'text-emerald-500' : 'text-slate-200 hover:text-emerald-400'}`}>
                            {item.isCompleted ? <CheckCircle size={24} /> : <Circle size={24} />}
                          </button>
                          <div className="flex-1">
                            <div className={`text-sm font-bold flex items-center gap-2 ${item.isCompleted ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                              {!hasPrice && !fromItinerary && <Flag size={10} className="text-slate-300" />}
                              {fromItinerary && !item.isCompleted && <Map size={10} className="text-emerald-500" />}
                              {item.name}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              {hasPrice ? (
                                <>
                                  <span className="text-[10px] font-mono font-black text-indigo-600">¥{item.price?.toLocaleString()}</span>
                                  {isBestPrice && (
                                    <span className="flex items-center gap-1 text-[8px] font-black text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                                      <Zap size={8} fill="currentColor"/> 最便宜
                                    </span>
                                  )}
                                  {hasOtherPrices && !isBestPrice && (
                                    <span className="text-[8px] font-bold text-slate-300 italic">其他店家較便宜...</span>
                                  )}
                                </>
                              ) : (
                                <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">
                                  {fromItinerary ? `預定於 ${fromItinerary.activityTitle}` : '口袋項目 / 無金額'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setItemToDelete(item)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={16}/></button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 比價雷達面板 */}
      {(Object.entries(priceComparison) as [string, { minPrice: number; locations: string[] }][]).filter(([_, info]) => info.locations.length > 1).length > 0 && (
        <div className="bg-indigo-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
          <TrendingDown className="absolute right-[-20px] top-[-20px] text-white/5" size={120} />
          <h3 className="text-[10px] text-white/40 uppercase font-black tracking-[0.2em] mb-6">跨店比價雷達 Price Radar</h3>
          
          <div className="space-y-4">
            {(Object.entries(priceComparison) as [string, { minPrice: number; locations: string[] }][]).filter(([_, info]) => info.locations.length > 1).map(([name, comparisonData]) => (
              <div key={name} className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-black uppercase tracking-wider">{name}</span>
                  <span className="text-[10px] font-mono bg-emerald-500 text-white px-2 py-0.5 rounded-full">最優 ¥{comparisonData.minPrice.toLocaleString()}</span>
                </div>
                <div className="space-y-2">
                  {data.wishlistItems.filter(i => i.name.toLowerCase().trim() === name && i.price !== undefined).map(i => {
                    const loc = data.wishlistLocations.find(l => l.id === i.locationId);
                    return (
                      <div key={i.id} className="flex justify-between text-[10px]">
                        <span className="opacity-60">{loc?.name || '未知店家'}</span>
                        <span className={`font-mono ${i.price === comparisonData.minPrice ? 'text-emerald-400 font-bold' : 'opacity-40'}`}>
                          ¥{i.price?.toLocaleString()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Wishlist;

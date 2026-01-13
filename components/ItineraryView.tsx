
import React, { useState, useMemo } from 'react';
import { AppState, ItineraryDay, ItineraryActivity } from '../types';
import { FIXED_ITINERARY } from '../itineraryData';
import { 
  MapPin, Train, Plane, Hotel, Utensils, ShoppingBag, Star, 
  PlaneTakeoff, ShoppingCart, Navigation2, ConciergeBell, Compass, Layers, Plus
} from 'lucide-react';

interface ItineraryViewProps {
  data: AppState;
}

const ItineraryView: React.FC<ItineraryViewProps> = ({ data }) => {
  const days = FIXED_ITINERARY;
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  
  // 方案切換狀態 (針對 1/18)
  const [planVersion, setPlanVersion] = useState<'A' | 'B'>('A');

  const getIcon = (activity: ItineraryActivity) => {
    const { type, title } = activity;
    const iconClass = "text-[#8da392]";
    const size = 18;

    switch (type) {
      case 'flight': 
        return <PlaneTakeoff size={size} className={iconClass} />;
      case 'transport': 
        return <Train size={size} className={iconClass} />;
      case 'hotel': 
        return <Hotel size={size} className={iconClass} />;
      case 'food': 
        return <Utensils size={size} className={iconClass} />;
      case 'shopping': 
        return <ShoppingBag size={size} className={iconClass} />;
      case 'activity':
        if (title.includes('報到') || title.includes('手續') || title.includes('Check') || title.includes('托運') || title.includes('退房')) {
          return <ConciergeBell size={size} className={iconClass} />;
        }
        return <Compass size={size} className={iconClass} />;
      default: 
        return <MapPin size={size} className={iconClass} />;
    }
  };

  const currentDay = days[activeDayIndex] || { date: '---', dayLabel: 'D0', activities: [] };

  // 根據版本過濾活動
  const filteredActivities = useMemo(() => {
    return currentDay.activities.filter(activity => {
      if (!activity.version || activity.version === 'COMMON') return true;
      return activity.version === planVersion;
    });
  }, [currentDay, planVersion]);

  const flightHighlights = useMemo(() => {
    const flights = currentDay.activities.filter(a => a.type === 'flight');
    return flights.filter(f => 
      f.title.includes('機') || 
      f.title.includes('航空') || 
      f.title.toLowerCase().includes('flight')
    ).map(f => {
      const isStarlux = f.title.includes('星宇') || (f.subItems?.some(s => s.text.includes('星宇')));
      return {
        ...f,
        isStarlux,
        cleanSubItems: f.subItems?.filter(s => 
          s.text.includes('航空') || 
          s.text.includes('托運') ||
          s.text.includes('班次')
        ) || []
      };
    });
  }, [currentDay]);

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 pb-40 font-sans">
      {/* 頂部日期導覽 */}
      <div className="sticky top-0 z-50 bg-[#fdfbf7]/95 backdrop-blur-sm py-4 mb-10 border-b border-slate-100/50">
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar items-center">
          {days.map((day, idx) => {
            const isActive = activeDayIndex === idx;
            return (
              <button
                key={day.id}
                onClick={() => setActiveDayIndex(idx)}
                className={`shrink-0 flex flex-col items-center min-w-[75px] py-4 rounded-[1.8rem] transition-all border-2 ${
                  isActive 
                  ? 'bg-[#8da392] border-[#8da392] text-[#1e293b] shadow-xl shadow-[#8da392]/20' 
                  : 'bg-white border-slate-50 text-slate-400 hover:border-[#ccdacc]'
                }`}
              >
                <span className={`text-[9px] font-black mb-1 ${isActive ? 'text-[#1e293b]/60' : 'text-slate-300'}`}>{day.dayLabel}</span>
                <span className="text-xs font-black">{day.date}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 當前日期大標題 & 方案切換按鈕 */}
      <div className="mb-10 animate-fade-in px-2 flex flex-col gap-5">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">{currentDay.date} 行程規劃</h2>
          <p className="text-[10px] text-[#8da392] font-bold uppercase tracking-[0.2em] mt-1 opacity-80">Departure Schedule</p>
        </div>

        {/* 方案切換 UI (僅在 Day 2 顯示) */}
        {currentDay.activities.some(a => a.version === 'A' || a.version === 'B') && (
          <div className="bg-slate-100 p-1.5 rounded-3xl flex relative w-full shadow-inner border border-slate-200">
            <button 
              onClick={() => setPlanVersion('A')}
              className={`flex-1 py-3 px-4 rounded-2xl text-[10px] font-black tracking-widest transition-all z-10 flex items-center justify-center gap-2 ${planVersion === 'A' ? 'text-indigo-700' : 'text-slate-400'}`}
            >
              <Layers size={14} /> 方案一：托運服務
            </button>
            <button 
              onClick={() => setPlanVersion('B')}
              className={`flex-1 py-3 px-4 rounded-2xl text-[10px] font-black tracking-widest transition-all z-10 flex items-center justify-center gap-2 ${planVersion === 'B' ? 'text-emerald-700' : 'text-slate-400'}`}
            >
              <Hotel size={14} /> 方案二：先跑飯店
            </button>
            <div className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white rounded-2xl shadow-lg transition-all duration-300 ${planVersion === 'B' ? 'left-[calc(50%+3px)]' : 'left-1.5'}`}></div>
          </div>
        )}
      </div>

      {/* 行程為空時的提示 */}
      {filteredActivities.length === 0 && (
        <div className="text-center py-20 bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-100">
           <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
             <MapPin size={24} />
           </div>
           <p className="text-sm font-bold text-slate-400">這一天暫時還沒有安排行程</p>
           <p className="text-[10px] text-slate-300 mt-1 uppercase tracking-widest">Enjoy the free flow</p>
        </div>
      )}

      {/* 核心視覺：擬真長方形機票 */}
      {flightHighlights.length > 0 && (
        <div className="mb-12 animate-fade-in px-1">
          {flightHighlights.map((flight) => {
            const isReturnFlight = currentDay.date === '01/24';
            const depTime = isReturnFlight ? '14:00' : '09:20';
            const arrTime = isReturnFlight ? '16:15' : '12:50';
            const depCode = isReturnFlight ? 'KIX' : 'TPE';
            const arrCode = isReturnFlight ? 'TPE' : 'KIX';
            const flightNo = isReturnFlight ? 'JX823' : 'JX822';
            const depLabel = isReturnFlight ? 'Osaka' : 'Terminal 1';
            const arrLabel = isReturnFlight ? 'Taipei' : 'Osaka';

            return (
              <div key={flight.id} className="relative group mb-6">
                <div className="bg-white rounded-[1.2rem] overflow-hidden shadow-lg border border-slate-100 flex flex-row w-full min-h-[110px] font-serif">
                  {/* 左側資訊區 */}
                  <div className="flex-[2.5] p-5 flex flex-col justify-center relative bg-white">
                    <div className="absolute top-4 right-5 flex flex-col items-end opacity-40">
                      <span className="text-slate-800 text-[8px] font-normal tracking-[0.4em] uppercase">
                        {flight.isStarlux ? 'STARLUX' : 'FLIGHT'}
                      </span>
                      <div className="h-[0.5px] w-5 bg-[#8da392] mt-0.5 opacity-50"></div>
                    </div>

                    <div className="grid grid-cols-3 items-center w-full gap-1">
                      <div className="text-left">
                        <p className="text-[7px] text-slate-300 font-normal uppercase mb-1 tracking-widest font-sans">{depCode}</p>
                        <h3 className="text-xl font-normal text-slate-700 tracking-[0.05em] leading-none">{depTime}</h3>
                        <p className="text-[6px] text-slate-400 font-normal uppercase mt-2 font-sans">{depLabel}</p>
                      </div>
                      
                      <div className="flex flex-col items-center px-1">
                        <div className="w-full border-t border-dashed border-slate-200 relative flex justify-center mb-1.5">
                          <Plane size={9} className="text-[#8da392] absolute -top-1.5 bg-white px-0.5" />
                        </div>
                        <span className="text-[6px] font-normal text-slate-400 uppercase tracking-[0.4em]">{flightNo}</span>
                      </div>

                      <div className="text-right">
                        <p className="text-[7px] text-slate-300 font-normal uppercase mb-1 tracking-widest font-sans">{arrCode}</p>
                        <h3 className="text-xl font-normal text-slate-700 tracking-[0.05em] leading-none">{arrTime}</h3>
                        <p className="text-[6px] text-slate-400 font-normal uppercase mt-2 font-sans">{arrLabel}</p>
                      </div>
                    </div>
                  </div>

                  {/* 撕票虛線區 */}
                  <div className="relative w-4 flex flex-col items-center justify-center bg-white shrink-0">
                    <div className="absolute top-[-8px] left-1/2 -translate-x-1/2 w-4 h-4 bg-[#fdfbf7] rounded-full border border-slate-100 shadow-inner"></div>
                    <div className="absolute bottom-[-8px] left-1/2 -translate-x-1/2 w-4 h-4 bg-[#fdfbf7] rounded-full border border-slate-100 shadow-inner"></div>
                    <div className="h-full border-l border-dashed border-slate-100"></div>
                  </div>

                  {/* 右側存根區 */}
                  <div className="flex-1 bg-slate-50/30 p-4 flex flex-col justify-between border-l border-slate-50">
                    <div>
                      <p className="text-[6px] text-slate-300 font-normal uppercase tracking-widest mb-2 font-sans">BOARDING</p>
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span className="text-[6px] font-normal text-slate-400 uppercase font-sans">CL</span>
                          <span className="text-[7px] font-normal text-slate-600">EY</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[6px] font-normal text-slate-400 uppercase font-sans">GATE</span>
                          <span className="text-[7px] font-normal text-slate-600">TBD</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 font-sans">
                      <div className="flex justify-between items-end">
                        <div className="text-left">
                          <p className="text-[5px] text-slate-300 font-bold uppercase tracking-tighter">Seat</p>
                          <p className="text-[8px] font-bold text-slate-800 uppercase">TBD</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[5px] text-slate-300 font-bold uppercase tracking-tighter">Date</p>
                          <p className="text-[8px] font-bold text-slate-800 uppercase">{currentDay.date}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="absolute inset-x-4 -bottom-1 bg-slate-200/10 h-4 rounded-full -z-10 blur-lg"></div>
              </div>
            );
          })}
        </div>
      )}

      {/* 詳細行程列表 */}
      <div className="relative space-y-10 animate-fade-in">
        {filteredActivities.length > 0 && (
          <div className="absolute left-[85px] top-4 bottom-4 w-[1px] bg-[#ccdacc]/30 z-0"></div>
        )}

        {filteredActivities.map((activity) => (
          <div key={activity.id} className={`relative ${activity.type === 'flight' && flightHighlights.some(fh => fh.id === activity.id) ? 'opacity-30 grayscale scale-95 origin-left' : ''}`}>
            <div className="relative flex items-start group mb-4">
              <div className="w-[70px] shrink-0 pt-3 text-right pr-4">
                {activity.time ? (
                  <span className="text-[10px] font-black text-slate-600 bg-[#ccdacc]/20 px-1.5 py-0.5 rounded uppercase font-sans">
                    {activity.time}
                  </span>
                ) : (
                  <span className="text-[8px] font-bold text-slate-300 uppercase tracking-tighter font-sans">Planned</span>
                )}
              </div>

              <div className={`relative z-10 w-7 h-7 rounded-full bg-white border flex items-center justify-center shrink-0 shadow-sm mt-1.5 ${activity.version && activity.version !== 'COMMON' ? 'border-indigo-400' : 'border-[#8da392]'}`}>
                {getIcon(activity)}
              </div>

              <div className="flex-1 pl-4 pt-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black text-slate-800 tracking-tight leading-tight">
                    {activity.title}
                  </h3>
                  {activity.version && activity.version !== 'COMMON' && (
                    <span className={`text-[7px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-tighter ${activity.version === 'A' ? 'bg-indigo-50 text-indigo-500' : 'bg-emerald-50 text-emerald-500'}`}>
                      {activity.version === 'A' ? '方案 A' : '方案 B'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 交通註記 */}
            {activity.transportNote && (
              <div className="ml-[100px] mb-4 bg-blue-50/40 border-l-2 border-blue-300 p-3 rounded-r-xl">
                <div className="flex items-center gap-1.5 mb-1 opacity-60">
                  <Train size={10} className="text-blue-500" />
                  <span className="text-[8px] font-black text-blue-600 uppercase tracking-widest">Transport Info</span>
                </div>
                <div className="text-[11px] font-bold text-slate-500 leading-relaxed">{activity.transportNote}</div>
              </div>
            )}

            {/* 地圖按鈕 */}
            {activity.mapUrl && (
              <div className="ml-[100px] mb-4">
                <a 
                  href={activity.mapUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#1e293b] text-white px-4 py-2 rounded-xl hover:bg-[#8da392] transition-all shadow-sm group"
                >
                  <Navigation2 size={12} className="text-white group-hover:rotate-12 transition-transform" />
                  <span className="text-[10px] font-bold">查看地圖位置</span>
                </a>
              </div>
            )}

            {/* 子項目列表 */}
            {activity.subItems && activity.subItems.length > 0 && (
              <div className="space-y-2 ml-[85px]">
                {activity.subItems.map((sub, sIdx) => (
                  <div key={sIdx} className="relative flex items-start group/item pl-4">
                    <div className="absolute left-[11px] top-[14px] w-1.5 h-1.5 rounded-full bg-slate-200 border border-white"></div>
                    <div className="flex-1 bg-white/40 p-2.5 rounded-xl border border-transparent hover:border-slate-100 hover:bg-white transition-all shadow-sm">
                      <div className="flex items-center gap-2 mb-0.5">
                        {sub.time && <span className="text-[8px] font-black text-[#8da392] bg-[#8da392]/5 px-1 rounded font-sans">{sub.time}</span>}
                      </div>
                      <p className="text-[12px] font-medium text-slate-500 leading-snug">{sub.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 購物/願望目標 */}
            {activity.wishlist && activity.wishlist.length > 0 && (
              <div className="ml-[100px] mt-4 bg-rose-50/40 border border-rose-100/50 p-3 rounded-xl shadow-sm">
                <div className="flex items-center gap-1.5 mb-2">
                  <ShoppingCart size={10} className="text-rose-400" />
                  <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest">Wishlist Targets</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {activity.wishlist.map((target, tIdx) => (
                    <span key={tIdx} className="text-[9px] font-bold bg-white border border-rose-100 text-rose-600 px-2 py-0.5 rounded-md">
                      {target}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-20 pt-10 border-t border-slate-100 text-center opacity-20">
        <p className="text-[9px] font-black uppercase tracking-[0.8em]">Kyoto Flow v2.8</p>
      </div>
    </div>
  );
};

export default ItineraryView;

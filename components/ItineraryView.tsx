import React, { useState, useMemo } from 'react';
import { AppState, ItineraryDay, ItineraryActivity, ItinerarySubItem } from '../types';
import { 
  MapPin, Train, Plane, Hotel, Utensils, ShoppingBag, Star, 
  PlaneTakeoff, ShoppingCart, Navigation2, ConciergeBell, Compass, 
  Layers, Plus, Pencil, Trash2, X, PlusCircle, Check
} from 'lucide-react';

interface ItineraryViewProps {
  data: AppState;
  onUpdateItinerary: (days: ItineraryDay[]) => void;
}

interface ActivityFormState extends Partial<ItineraryActivity> {
  subItemsText?: string;
  wishlistText?: string;
}

const ItineraryView: React.FC<ItineraryViewProps> = ({ data, onUpdateItinerary }) => {
  const days = data.itineraryDays || [];
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [planVersion, setPlanVersion] = useState<'A' | 'B'>('A');

  // Modals state
  const [editingActivity, setEditingActivity] = useState<ActivityFormState | null>(null);
  const [editingDay, setEditingDay] = useState<{ date: string; dayLabel: string } | null>(null);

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

  const currentDay = days[activeDayIndex] || { id: '', date: '---', dayLabel: 'D0', activities: [] };

  const filteredActivities = useMemo(() => {
    if (!currentDay.activities) return [];
    return currentDay.activities.filter(activity => {
      if (!activity.version || activity.version === 'COMMON') return true;
      return activity.version === planVersion;
    });
  }, [currentDay, planVersion]);

  const flightHighlights = useMemo(() => {
    if (!currentDay.activities) return [];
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

  // Day Management
  const handleAddDay = () => {
    const nextIdx = days.length + 1;
    const newDay: ItineraryDay = {
      id: 'day-' + Date.now(),
      date: '新增日期',
      dayLabel: `DAY${nextIdx}`,
      activities: []
    };
    const updated = [...days, newDay];
    onUpdateItinerary(updated);
    setActiveDayIndex(days.length); // switch to newly created day
  };

  const handleDeleteDay = () => {
    if (days.length <= 1) {
      alert('至少需要保留一天的行程！');
      return;
    }
    if (window.confirm(`確定要刪除整個 ${currentDay.dayLabel} (${currentDay.date}) 的行程嗎？這將會清除當天的所有活動資料。`)) {
      const updated = days.filter(d => d.id !== currentDay.id);
      onUpdateItinerary(updated);
      setActiveDayIndex(Math.max(0, activeDayIndex - 1));
    }
  };

  const handleSaveDayMeta = () => {
    if (!editingDay) return;
    const updated = days.map((d, idx) => {
      if (idx === activeDayIndex) {
        return {
          ...d,
          date: editingDay.date,
          dayLabel: editingDay.dayLabel
        };
      }
      return d;
    });
    onUpdateItinerary(updated);
    setEditingDay(null);
  };

  // Activity Management
  const handleOpenAddActivity = () => {
    setEditingActivity({
      id: '',
      title: '',
      type: 'activity',
      time: '',
      transportNote: '',
      mapUrl: '',
      version: 'COMMON',
      subItems: [],
      wishlist: []
    });
  };

  const handleOpenEditActivity = (act: ItineraryActivity) => {
    setEditingActivity({ ...act });
  };

  const handleDeleteActivity = (actId: string) => {
    if (window.confirm('確定要刪除這項行程活動嗎？')) {
      const updatedActivities = currentDay.activities.filter(a => a.id !== actId);
      const updatedDays = days.map((d, idx) => {
        if (idx === activeDayIndex) {
          return { ...d, activities: updatedActivities };
        }
        return d;
      });
      onUpdateItinerary(updatedDays);
    }
  };

  const handleSaveActivity = (formData: Partial<ItineraryActivity> & { subItemsText?: string; wishlistText?: string }) => {
    if (!formData.title) {
      alert('項目名稱為必填欄位！');
      return;
    }

    // Parse subItems text block
    let subItems: ItinerarySubItem[] = [];
    if (formData.subItemsText) {
      subItems = formData.subItemsText.split('\n')
        .map(line => line.trim())
        .filter(Boolean)
        .map(line => {
          const timeMatch = line.match(/^(\d{2}:\d{2}(?:-\d{2}:\d{2})?)\s+(.*)$/);
          if (timeMatch) {
            return { time: timeMatch[1], text: timeMatch[2] };
          }
          return { text: line };
        });
    }

    // Parse wishlist comma list
    let wishlist: string[] = [];
    if (formData.wishlistText) {
      wishlist = formData.wishlistText.split(',')
        .map(x => x.trim())
        .filter(Boolean);
    }

    const activityData: ItineraryActivity = {
      id: formData.id || 'act-' + Date.now(),
      title: formData.title,
      type: formData.type || 'activity',
      time: formData.time || undefined,
      transportNote: formData.transportNote || undefined,
      mapUrl: formData.mapUrl || undefined,
      version: (formData.version as any) || 'COMMON',
      subItems: subItems.length > 0 ? subItems : undefined,
      wishlist: wishlist.length > 0 ? wishlist : undefined
    };

    let updatedActivities = [...(currentDay.activities || [])];
    if (formData.id) {
      // Edit mode
      updatedActivities = updatedActivities.map(a => a.id === formData.id ? activityData : a);
    } else {
      // Add mode
      updatedActivities.push(activityData);
    }

    // Sort by time if time exists
    updatedActivities.sort((a, b) => {
      if (!a.time) return 1;
      if (!b.time) return -1;
      return a.time.localeCompare(b.time);
    });

    const updatedDays = days.map((d, idx) => {
      if (idx === activeDayIndex) {
        return { ...d, activities: updatedActivities };
      }
      return d;
    });

    onUpdateItinerary(updatedDays);
    setEditingActivity(null);
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 pb-40 font-sans">
      
      {/* 頂部日期導覽與新增天數 */}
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
          
          {/* 新增天數按鈕 */}
          <button
            onClick={handleAddDay}
            className="shrink-0 flex flex-col items-center justify-center min-w-[50px] h-[66px] rounded-[1.8rem] bg-slate-50 border border-dashed border-slate-200 text-slate-400 hover:bg-slate-100 hover:border-slate-300 transition-all"
            title="新增日程天數"
          >
            <Plus size={20} />
            <span className="text-[8px] font-bold mt-1">ADD</span>
          </button>
        </div>
      </div>

      {/* 當前日期大標題 & 方案切換與管理天數 */}
      <div className="mb-10 animate-fade-in px-2 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">{currentDay.date} 行程規劃</h2>
              <button 
                onClick={() => setEditingDay({ date: currentDay.date, dayLabel: currentDay.dayLabel })}
                className="text-slate-300 hover:text-slate-600 transition-colors p-1"
                title="修改日期資訊"
              >
                <Pencil size={14} />
              </button>
              <button 
                onClick={handleDeleteDay}
                className="text-slate-300 hover:text-red-500 transition-colors p-1"
                title="刪除這一天"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <p className="text-[10px] text-[#8da392] font-bold uppercase tracking-[0.2em] mt-1 opacity-80">
              {currentDay.dayLabel} - Schedule
            </p>
          </div>

          <button 
            onClick={handleOpenAddActivity}
            className="bg-slate-800 text-white hover:bg-black px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <PlusCircle size={14} /> 新增活動
          </button>
        </div>

        {/* 方案切換 UI (僅在當天行程有區分 A/B 方案時顯示) */}
        {currentDay.activities && currentDay.activities.some(a => a.version === 'A' || a.version === 'B') && (
          <div className="bg-slate-100 p-1.5 rounded-3xl flex relative w-full shadow-inner border border-slate-200">
            <button 
              onClick={() => setPlanVersion('A')}
              className={`flex-1 py-3 px-4 rounded-2xl text-[10px] font-black tracking-widest transition-all z-10 flex items-center justify-center gap-2 ${planVersion === 'A' ? 'text-indigo-700' : 'text-slate-400'}`}
            >
              <Layers size={14} /> 方案一
            </button>
            <button 
              onClick={() => setPlanVersion('B')}
              className={`flex-1 py-3 px-4 rounded-2xl text-[10px] font-black tracking-widest transition-all z-10 flex items-center justify-center gap-2 ${planVersion === 'B' ? 'text-emerald-700' : 'text-slate-400'}`}
            >
              <Hotel size={14} /> 方案二
            </button>
            <div className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white rounded-2xl shadow-lg transition-all duration-300 ${planVersion === 'B' ? 'left-[calc(50%+3px)]' : 'left-1.5'}`}></div>
          </div>
        )}
      </div>

      {/* 行程為空時的提示 */}
      {filteredActivities.length === 0 && (
        <div className="text-center py-20 bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-100 mb-6">
           <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
             <MapPin size={24} />
           </div>
           <p className="text-sm font-bold text-slate-400">這一天暫時還沒有安排行程</p>
           <p className="text-[10px] text-slate-300 mt-1 uppercase tracking-widest">Enjoy the free flow</p>
        </div>
      )}

      {/* 擬真機票渲染 (Flight highlights) */}
      {flightHighlights.length > 0 && (
        <div className="mb-12 animate-fade-in px-1">
          {flightHighlights.map((flight) => {
            const isReturnFlight = currentDay.date === '01/24';
            const depTime = flight.time || (isReturnFlight ? '14:00' : '09:20');
            const arrTime = isReturnFlight ? '16:15' : '12:50';
            const depCode = isReturnFlight ? 'KIX' : 'TPE';
            const arrCode = isReturnFlight ? 'TPE' : 'KIX';
            const flightNo = isReturnFlight ? 'JX823' : 'JX822';
            const depLabel = isReturnFlight ? 'Osaka' : 'Terminal 1';
            const arrLabel = isReturnFlight ? 'Taipei' : 'Osaka';

            return (
              <div key={flight.id} className="relative group mb-6">
                <div className="bg-white rounded-[1.2rem] overflow-hidden shadow-lg border border-slate-100 flex flex-row w-full min-h-[110px] font-serif">
                  {/* 左側資訊 */}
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

                  {/* 撕票線 */}
                  <div className="relative w-4 flex flex-col items-center justify-center bg-white shrink-0">
                    <div className="absolute top-[-8px] left-1/2 -translate-x-1/2 w-4 h-4 bg-[#fdfbf7] rounded-full border border-slate-100 shadow-inner"></div>
                    <div className="absolute bottom-[-8px] left-1/2 -translate-x-1/2 w-4 h-4 bg-[#fdfbf7] rounded-full border border-slate-100 shadow-inner"></div>
                    <div className="h-full border-l border-dashed border-slate-100"></div>
                  </div>

                  {/* 右側存根 */}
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
          <div key={activity.id} className="relative group">
            {/* 行程本身項目 */}
            <div className="relative flex items-start mb-4">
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

              <div className="flex-1 pl-4 pt-2 flex items-center justify-between min-w-0">
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-black text-slate-800 tracking-tight leading-tight truncate">
                      {activity.title}
                    </h3>
                    {activity.version && activity.version !== 'COMMON' && (
                      <span className={`text-[7px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-tighter ${activity.version === 'A' ? 'bg-indigo-50 text-indigo-500' : 'bg-emerald-50 text-emerald-500'}`}>
                        {activity.version === 'A' ? '方案 A' : '方案 B'}
                      </span>
                    )}
                  </div>
                </div>

                {/* 編輯/刪除按鈕，Hover 時或點擊時顯露 */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-[#fdfbf7] pl-2 z-20 shrink-0">
                  <button 
                    onClick={() => handleOpenEditActivity(activity)}
                    className="p-1 text-slate-300 hover:text-slate-600 transition-colors"
                    title="編輯此項目"
                  >
                    <Pencil size={12} />
                  </button>
                  <button 
                    onClick={() => handleDeleteActivity(activity.id)}
                    className="p-1 text-slate-300 hover:text-red-500 transition-colors"
                    title="刪除此項目"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>

            {/* 交通說明 */}
            {activity.transportNote && (
              <div className="ml-[100px] mb-4 bg-blue-50/40 border-l-2 border-blue-300 p-3 rounded-r-xl">
                <div className="flex items-center gap-1.5 mb-1 opacity-60">
                  <Train size={10} className="text-blue-500" />
                  <span className="text-[8px] font-black text-blue-600 uppercase tracking-widest">Transport Info</span>
                </div>
                <div className="text-[11px] font-bold text-slate-500 leading-relaxed">{activity.transportNote}</div>
              </div>
            )}

            {/* 地圖位置 */}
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

            {/* 購物願望 */}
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
        <p className="text-[9px] font-black uppercase tracking-[0.8em]">富士山自由行行程系統</p>
      </div>

      {/* 修改天數日期 Modal */}
      {editingDay && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-6 w-full max-w-sm border border-slate-100 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">📝 編輯日期資訊</h3>
            <div className="space-y-3">
              <div>
                <label className="text-[8px] text-gray-400 block mb-1">日期 (例如: 01/17)</label>
                <input 
                  type="text" 
                  value={editingDay.date} 
                  onChange={(e) => setEditingDay({ ...editingDay, date: e.target.value })}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl p-3 text-xs outline-none focus:border-slate-300"
                />
              </div>
              <div>
                <label className="text-[8px] text-gray-400 block mb-1">標籤 (例如: DAY1)</label>
                <input 
                  type="text" 
                  value={editingDay.dayLabel} 
                  onChange={(e) => setEditingDay({ ...editingDay, dayLabel: e.target.value })}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl p-3 text-xs outline-none focus:border-slate-300"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setEditingDay(null)}
                className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold hover:bg-slate-200"
              >
                取消
              </button>
              <button 
                onClick={handleSaveDayMeta}
                className="flex-1 py-3 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-black"
              >
                確定儲存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 新增/編輯活動 Modal */}
      {editingActivity && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-[2rem] p-6 w-full max-w-md border border-slate-100 shadow-2xl space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              {editingActivity.id ? '✏️ 編輯行程項目' : '➕ 新增行程項目'}
            </h3>
            
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[8px] text-gray-400 block mb-1">時間 (例如: 14:00，選填)</label>
                  <input 
                    type="text" 
                    placeholder="HH:MM"
                    value={editingActivity.time || ''} 
                    onChange={(e) => setEditingActivity({ ...editingActivity, time: e.target.value })}
                    className="w-full bg-slate-50 border border-gray-100 rounded-xl p-3 outline-none"
                  />
                </div>
                <div>
                  <label className="text-[8px] text-gray-400 block mb-1">活動類型 (圖示)</label>
                  <select 
                    value={editingActivity.type || 'activity'} 
                    onChange={(e) => setEditingActivity({ ...editingActivity, type: e.target.value as any })}
                    className="w-full bg-slate-50 border border-gray-100 rounded-xl p-3 outline-none"
                  >
                    <option value="activity">🎯 一般活動</option>
                    <option value="transport">🚗 交通/移動</option>
                    <option value="hotel">🏨 飯店住宿</option>
                    <option value="food">🍴 美食餐飲</option>
                    <option value="shopping">🛍️ 購物/逛街</option>
                    <option value="flight">✈️ 航班機票</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[8px] text-gray-400 block mb-1">項目名稱 (必填)</label>
                <input 
                  type="text" 
                  placeholder="例如: 富士急樂園"
                  value={editingActivity.title || ''} 
                  onChange={(e) => setEditingActivity({ ...editingActivity, title: e.target.value })}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl p-3 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[8px] text-gray-400 block mb-1">方案版本 (A/B 方案)</label>
                  <select 
                    value={editingActivity.version || 'COMMON'} 
                    onChange={(e) => setEditingActivity({ ...editingActivity, version: e.target.value as any })}
                    className="w-full bg-slate-50 border border-gray-100 rounded-xl p-3 outline-none"
                  >
                    <option value="COMMON">通用 (COMMON)</option>
                    <option value="A">方案 A (Version A)</option>
                    <option value="B">方案 B (Version B)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[8px] text-gray-400 block mb-1">地圖超連結 (Map URL，選填)</label>
                  <input 
                    type="text" 
                    placeholder="https://maps.app.goo.gl/..."
                    value={editingActivity.mapUrl || ''} 
                    onChange={(e) => setEditingActivity({ ...editingActivity, mapUrl: e.target.value })}
                    className="w-full bg-slate-50 border border-gray-100 rounded-xl p-3 outline-none"
                  />
                </div>
              </div>

              {editingActivity.type === 'transport' && (
                <div>
                  <label className="text-[8px] text-gray-400 block mb-1">交通工具與備註 (Transport Note，選填)</label>
                  <input 
                    type="text" 
                    placeholder="例如: 富士回遊 1 號"
                    value={editingActivity.transportNote || ''} 
                    onChange={(e) => setEditingActivity({ ...editingActivity, transportNote: e.target.value })}
                    className="w-full bg-slate-50 border border-gray-100 rounded-xl p-3 outline-none"
                  />
                </div>
              )}

              <div>
                <label className="text-[8px] text-gray-400 block mb-1">願望/購物目標 (以英文逗號分隔，選填)</label>
                <input 
                  type="text" 
                  placeholder="例如: 富士山御守, 造型明信片"
                  value={editingActivity.wishlist ? editingActivity.wishlist.join(', ') : ''} 
                  onChange={(e) => setEditingActivity({ ...editingActivity, wishlistText: e.target.value })}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl p-3 outline-none"
                />
              </div>

              <div>
                <label className="text-[8px] text-gray-400 block mb-1">
                  子日程明細 (Sub-items，一行一筆)
                </label>
                <p className="text-[7px] text-gray-400 mb-1">提示：可以在開頭加上時間（如：`12:00-13:00 吃午餐`），系統會自動辨識</p>
                <textarea 
                  rows={4}
                  placeholder="08:00 搭車出發&#10;10:00-12:00 第一景點遊玩&#10;午餐自理"
                  value={editingActivity.subItemsText !== undefined ? editingActivity.subItemsText : (
                    (editingActivity.subItems || [])
                      .map(s => s.time ? `${s.time} ${s.text}` : s.text)
                      .join('\n')
                  )}
                  onChange={(e) => setEditingActivity({ ...editingActivity, subItemsText: e.target.value })}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl p-3 outline-none font-mono"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setEditingActivity(null)}
                className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold hover:bg-slate-200"
              >
                取消
              </button>
              <button 
                onClick={() => handleSaveActivity(editingActivity)}
                className="flex-1 py-3 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-black"
              >
                確定儲存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItineraryView;

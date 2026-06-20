import React, { useState } from 'react';
import { AppState, ItineraryActivity } from '../types';
import { Printer, Book, Heart, Coins, Star, Info, Train, PlaneTakeoff, Hotel, Utensils, ShoppingBag, Compass, Loader2 } from 'lucide-react';

interface TripBookletProps {
  data: AppState;
}

const SOLID_COLORS = [
  'bg-[#d3b4d3]',
  'bg-[#a1b1cb]',
  'bg-[#ccdacc]',
  'bg-[#f4d8cd]',
  'bg-[#ebd3be]',
];

const TripBooklet: React.FC<TripBookletProps> = ({ data }) => {
  const [isPreparing, setIsPreparing] = useState(false);

  const handlePrint = () => {
    setIsPreparing(true);
    window.scrollTo(0, 0);
    
    setTimeout(() => {
      setIsPreparing(false);
      window.print();
    }, 1000);
  };

  const totalSpentTWD = data.expenses.reduce((sum, exp) => sum + exp.amountTWD, 0);
  const totalSpentJPY = data.expenses.reduce((sum, exp) => sum + exp.amountJPY, 0);

  const getIcon = (type: string, title: string) => {
    const iconClass = "text-[#8da392]";
    const size = 16;
    switch (type) {
      case 'flight': return <PlaneTakeoff size={size} className={iconClass} />;
      case 'transport': return <Train size={size} className={iconClass} />;
      case 'hotel': return <Hotel size={size} className={iconClass} />;
      case 'food': return <Utensils size={size} className={iconClass} />;
      case 'shopping': return <ShoppingBag size={size} className={iconClass} />;
      default: return <Compass size={size} className={iconClass} />;
    }
  };

  return (
    <div className="animate-fade-in space-y-8 pb-32">
      {/* 工具列 - 僅在螢幕上顯示 */}
      <div className="relative z-[100] print:hidden">
        <div className="bg-amber-50 p-5 rounded-3xl border border-amber-200 shadow-md flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-lg shadow-amber-200 shrink-0">
              <Book size={24} />
            </div>
            <div>
              <h3 className="text-sm font-black text-amber-900">富士山記帳故事書</h3>
              <p className="text-[10px] text-amber-700 font-bold uppercase tracking-tight opacity-70">PDF Export Mode</p>
            </div>
          </div>
          
          <div className="flex flex-col items-center sm:items-end gap-2">
            <button 
              type="button"
              onClick={handlePrint}
              disabled={isPreparing}
              className="bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white px-8 py-4 rounded-2xl text-xs font-black flex items-center gap-2 shadow-xl shadow-amber-200 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
            >
              {isPreparing ? (
                <><Loader2 size={18} className="animate-spin" /> 準備中...</>
              ) : (
                <><Printer size={18} /> 生成 PDF 故事書</>
              )}
            </button>
            <div className="flex items-center gap-1 text-[9px] text-amber-800 font-bold opacity-60">
              <Info size={10} /> 點擊後選擇「另存為 PDF」即可下載
            </div>
          </div>
        </div>
      </div>

      {/* 故事書本體 */}
      <div id="printable-booklet" className="bg-white shadow-2xl rounded-[1.5rem] overflow-hidden print:shadow-none print:rounded-none booklet-page border border-slate-100">
        
        {/* 封面 */}
        <section className="min-h-[100vh] flex flex-col items-center justify-center p-8 md:p-12 relative text-center bg-[#fdfbf7] page-break-after-always">
          <div className="absolute top-12 left-12 opacity-10"><Star size={64} /></div>
          <div className="absolute bottom-12 right-12 opacity-10 rotate-12"><Heart size={64} /></div>
          
          <div className="space-y-6 w-full max-w-2xl mx-auto px-4">
            <div className="text-[12px] font-black tracking-[0.5em] text-slate-400 uppercase">A Journey to Remember</div>
            <h1 className="text-4xl md:text-6xl font-serif font-light text-slate-800 tracking-tight leading-tight">
              2026 富士山<br/>
              <span className="italic font-normal text-2xl md:text-4xl block mt-2 underline decoration-[#ccdacc] decoration-4 underline-offset-8">旅行記帳手冊</span>
            </h1>
            <div className="w-24 h-px bg-[#8da392] mx-auto opacity-30 my-10"></div>
            <div className="flex flex-wrap items-center justify-center gap-10 text-slate-500">
               {(data.users || []).map((u, idx) => {
                 const color = SOLID_COLORS[idx % SOLID_COLORS.length];
                 return (
                   <div key={u} className="flex flex-col items-center">
                     <div className={`w-16 h-16 rounded-full ${color} text-white flex items-center justify-center font-black mb-3 shadow-xl border-4 border-white text-xl`}>
                       {u[0]?.toUpperCase()}
                     </div>
                     <span className="text-[11px] font-black tracking-[0.2em] uppercase">{u}</span>
                   </div>
                 );
               })}
            </div>
          </div>
        </section>

        {/* 第一章：財務足跡 */}
        <section className="p-8 md:p-16 border-t border-slate-50 page-break-before-always bg-white min-h-[100vh]">
          <div className="flex items-baseline gap-4 mb-12">
            <span className="text-4xl font-serif italic text-slate-200">01</span>
            <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase">財務足跡 <span className="text-slate-300 font-light">/ Financial Footprint</span></h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-10">
              <div>
                <h4 className="text-[11px] font-black text-[#8da392] uppercase tracking-widest mb-4">匯率基準紀錄</h4>
                <div className="space-y-4 border-l-2 border-slate-50 pl-8">
                  {(data.users || []).map(u => {
                    const uw = data.wallet?.userWallets?.[u];
                    const rate = uw?.exchangeRate ?? 0.215;
                    return (
                      <div key={u} className="flex justify-between text-xs">
                        <span className="text-slate-400 font-bold">{u} 匯率</span>
                        <span className="font-mono font-black text-slate-800">{rate}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-slate-900 rounded-[3rem] p-8 text-white relative overflow-hidden shadow-xl">
                <Coins className="absolute right-[-20px] top-[-20px] text-white/5" size={120} />
                <div className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em] mb-6">旅程總結算</div>
                <div className="space-y-6 relative z-10">
                   <div>
                      <div className="text-3xl font-mono font-black tracking-tighter">NT$ {Math.round(totalSpentTWD).toLocaleString()}</div>
                      <div className="text-[10px] text-white/40 mt-1 uppercase font-bold tracking-[0.2em]">Total TWD</div>
                   </div>
                   <div className="h-px w-12 bg-white/20"></div>
                   <div>
                      <div className="text-xl font-mono font-bold text-emerald-400">¥ {Math.round(totalSpentJPY).toLocaleString()}</div>
                      <div className="text-[10px] text-white/30 mt-1 uppercase font-bold tracking-[0.2em]">Total JPY</div>
                   </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
               <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 h-full">
                  <h4 className="text-[11px] font-black text-[#8da392] uppercase tracking-widest mb-4">預算備註</h4>
                  <p className="text-xs text-slate-500 leading-relaxed italic">
                    此紀錄包含所有行前支出與日本當地的現金/信用卡消費。
                  </p>
               </div>
            </div>
          </div>
        </section>

        {/* 第二章：消費明細 */}
        <section className="p-8 md:p-16 border-t border-slate-50 page-break-before-always bg-[#fdfbf7]">
          <div className="flex items-baseline gap-4 mb-12">
            <span className="text-4xl font-serif italic text-slate-200">02</span>
            <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase">消費明細 <span className="text-slate-300 font-light">/ Spending Records</span></h2>
          </div>

          <div className="space-y-4">
            {[...data.expenses].sort((a,b) => a.id.localeCompare(b.id)).map((exp) => {
              const userIdx = (data.users || []).indexOf(exp.paidBy);
              const avatarColor = SOLID_COLORS[userIdx !== -1 ? userIdx % SOLID_COLORS.length : 0];
              return (
                <div key={exp.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 flex flex-row items-center justify-between gap-4 shadow-sm break-inside-avoid">
                  <div className="flex items-center gap-6">
                     <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-black shrink-0 ${avatarColor}`}>
                       {exp.paidBy[0]?.toUpperCase()}
                     </div>
                     <div>
                        <div className="text-sm font-black text-slate-800">{exp.description}</div>
                        <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                          {exp.date} · {exp.paymentMethod} · {exp.splitType === 'SHARED' ? '平分' : `個人 (${exp.paidBy})`}
                        </div>
                     </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono font-black text-slate-800">NT$ {exp.amountTWD.toLocaleString()}</div>
                    <div className="text-[10px] text-slate-400 font-mono">¥ {exp.amountJPY.toLocaleString()}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 第三章：行程地圖 */}
        <section className="p-8 md:p-16 border-t border-slate-50 page-break-before-always bg-white">
          <div className="flex items-baseline gap-4 mb-16">
            <span className="text-4xl font-serif italic text-slate-200">03</span>
            <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase">行程地圖 <span className="text-slate-300 font-light">/ Full Itinerary</span></h2>
          </div>
          
          <div className="space-y-24">
            {data.itineraryDays?.map((day) => (
              <div key={day.id} className="space-y-12 break-inside-avoid">
                <div className="flex items-center gap-6 border-b-2 border-slate-100 pb-6">
                  <div className="w-14 h-14 rounded-2xl bg-[#8da392] text-white flex flex-col items-center justify-center shadow-lg shrink-0">
                    <span className="text-[9px] font-black opacity-60 uppercase">{day.dayLabel}</span>
                    <span className="text-base font-black">{day.date.split('/')[1]}</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-serif italic text-slate-800">{day.date} 旅遊軌跡</h3>
                  </div>
                </div>

                <div className="relative space-y-10 pl-6 border-l-2 border-slate-50 ml-8">
                  {day.activities.map((activity) => (
                    <div key={activity.id} className="relative pl-10 break-inside-avoid">
                      <div className="absolute left-[-41px] top-1 w-6 h-6 rounded-full bg-white border-4 border-[#ccdacc] z-10 flex items-center justify-center">
                        {getIcon(activity.type, activity.title)}
                      </div>
                      <div className="space-y-2">
                         <div className="flex items-center gap-3">
                            {activity.time && <span className="text-[10px] font-mono font-black text-slate-400">{activity.time}</span>}
                            <h4 className="text-base font-black text-slate-700">{activity.title}</h4>
                         </div>
                         {activity.subItems && activity.subItems.length > 0 && (
                           <ul className="space-y-1.5 mt-2">
                             {activity.subItems.map((sub, sIdx) => (
                               <li key={sIdx} className="text-xs text-slate-500 flex items-start gap-2">
                                 <div className="w-1 h-1 rounded-full bg-slate-200 mt-1.5 shrink-0"></div>
                                 <span>{sub.text}</span>
                                </li>
                             ))}
                           </ul>
                         )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 封底 */}
        <section className="px-6 py-40 bg-slate-900 text-white text-center page-break-before-always relative overflow-hidden">
           <Star className="absolute top-10 right-10 text-white/5" size={250} />
           <div className="space-y-8 relative z-10 w-full max-w-2xl mx-auto">
              <div className="text-[11px] font-black tracking-[1.2em] opacity-40 uppercase">The End</div>
              <p className="text-2xl font-serif italic font-light opacity-80 leading-relaxed">
                "Travel is the only thing you buy that makes you richer."
              </p>
              <div className="pt-10 opacity-30 text-[9px] uppercase tracking-widest">
                2026 Fuji Memories
              </div>
           </div>
        </section>
      </div>

      <style>{`
        @media print {
          @page { 
            margin: 0; 
            size: auto; 
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
          html, body {
            height: auto !important;
            min-height: 100% !important;
            overflow: visible !important;
            background: white !important;
          }
          nav, .print-hidden, button, .no-scrollbar {
            display: none !important;
          }
          #root, main, .min-h-screen, div[class*="flex-1"] {
            display: block !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
            width: 100% !important;
            position: relative !important;
            left: 0 !important;
          }
          .md\\:ml-64 {
            margin-left: 0 !important;
          }
          .booklet-page {
            box-shadow: none !important;
            margin: 0 !important;
            width: 100% !important;
            border: none !important;
            display: block !important;
            background: white !important;
          }
          section {
            display: block !important;
            height: auto !important;
            width: 100% !important;
            page-break-inside: avoid !important;
          }
          .page-break-before-always {
            page-break-before: always !important;
          }
          .page-break-after-always {
            page-break-after: always !important;
          }
          .break-inside-avoid {
            page-break-inside: avoid !important;
          }
        }
      `}</style>
    </div>
  );
};

export default TripBooklet;

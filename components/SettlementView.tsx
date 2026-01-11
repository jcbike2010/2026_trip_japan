
import React, { useMemo, useState } from 'react';
import { AppState, Expense, User } from '../types';
import { ArrowRight, Receipt } from 'lucide-react';

interface SettlementViewProps {
  data: AppState;
}

const SettlementView: React.FC<SettlementViewProps> = ({ data }) => {
  const [viewUser, setViewUser] = useState<User | 'ALL'>('ALL');

  const stats = useMemo(() => {
    let dorisSharedPaidTWD = 0;
    let charlieSharedPaidTWD = 0;
    let dorisTotalResponsibilityTWD = 0;
    let charlieTotalResponsibilityTWD = 0;

    data.expenses.forEach(exp => {
      const isShared = exp.splitType === 'SHARED';
      if (isShared) {
        if (exp.paidBy === 'Doris') dorisSharedPaidTWD += exp.amountTWD;
        else charlieSharedPaidTWD += exp.amountTWD;
      }
      if (isShared || exp.splitType === 'INDIVIDUAL_DORIS') {
        const factor = isShared ? 0.5 : 1;
        dorisTotalResponsibilityTWD += exp.amountTWD * factor;
      }
      if (isShared || exp.splitType === 'INDIVIDUAL_CHARLIE') {
        const factor = isShared ? 0.5 : 1;
        charlieTotalResponsibilityTWD += exp.amountTWD * factor;
      }
    });

    const diff = dorisSharedPaidTWD - charlieSharedPaidTWD;
    const transferAmount = Math.abs(diff) / 2;
    const payer = diff > 0 ? 'Charlie' : 'Doris';
    const receiver = diff > 0 ? 'Doris' : 'Charlie';

    return {
      transferAmount,
      payer,
      receiver,
      dorisTotalResponsibilityTWD,
      charlieTotalResponsibilityTWD,
      isSettled: transferAmount < 1
    };
  }, [data]);

  const filteredExpenses = useMemo(() => {
    const sorted = [...data.expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    if (viewUser === 'ALL') return sorted;
    
    return sorted.filter(exp => 
      exp.splitType === 'SHARED' || 
      (viewUser === 'Doris' && exp.splitType === 'INDIVIDUAL_DORIS') ||
      (viewUser === 'Charlie' && exp.splitType === 'INDIVIDUAL_CHARLIE')
    );
  }, [data.expenses, viewUser]);

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-50 text-center space-y-3 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#d3b4d3] to-[#a1b1cb]"></div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Final Settlement</div>
        
        {!stats.isSettled ? (
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-4 mb-2">
              <span className={`text-lg font-bold ${stats.payer === 'Doris' ? 'text-[#d3b4d3]' : 'text-[#a1b1cb]'}`}>
                {stats.payer}
              </span>
              <div className="flex flex-col items-center">
                <span className="text-[8px] text-slate-300 font-bold">應付給</span>
                <ArrowRight className="text-slate-200" size={18} />
              </div>
              <span className={`text-lg font-bold ${stats.receiver === 'Doris' ? 'text-[#d3b4d3]' : 'text-[#a1b1cb]'}`}>
                {stats.receiver}
              </span>
            </div>
            
            <div className="space-y-0.5">
              <div className="text-3xl font-mono font-black text-slate-800 tracking-tighter">
                NT$ {Math.round(stats.transferAmount).toLocaleString()}
              </div>
              <p className="text-[9px] text-slate-300 font-bold uppercase tracking-widest">總支出結算 (含行前及在地消費)</p>
            </div>
          </div>
        ) : (
          <div className="py-2">
             <div className="text-3xl mb-1">✨</div>
             <p className="text-slate-500 text-sm font-medium">目前的帳務非常完美，不需結算</p>
          </div>
        )}
      </div>

      <div className="flex justify-around items-center px-4">
        <div 
          onClick={() => setViewUser('Doris')}
          className={`group flex flex-col items-center gap-3 cursor-pointer transition-all ${viewUser === 'Doris' ? 'scale-110' : 'opacity-40 grayscale'}`}
        >
          <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl border-4 transition-all ${viewUser === 'Doris' ? 'bg-[#d3b4d3] border-white shadow-xl shadow-[#d3b4d3]/30 text-white' : 'bg-slate-100 border-transparent text-slate-400'}`}>
            D
          </div>
          <div className="text-center">
            <div className="text-xs font-bold text-slate-700">Doris</div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">應負擔: ${Math.round(stats.dorisTotalResponsibilityTWD).toLocaleString()}</div>
          </div>
        </div>

        <div 
          onClick={() => setViewUser('ALL')}
          className={`flex flex-col items-center gap-2 cursor-pointer transition-all ${viewUser === 'ALL' ? 'scale-100 opacity-100' : 'opacity-20'}`}
        >
          <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center text-white shadow-lg">
            <Receipt size={20} />
          </div>
          <span className="text-[10px] font-bold text-slate-500">全部</span>
        </div>

        <div 
          onClick={() => setViewUser('Charlie')}
          className={`group flex flex-col items-center gap-3 cursor-pointer transition-all ${viewUser === 'Charlie' ? 'scale-110' : 'opacity-40 grayscale'}`}
        >
          <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl border-4 transition-all ${viewUser === 'Charlie' ? 'bg-[#a1b1cb] border-white shadow-xl shadow-[#a1b1cb]/30 text-white' : 'bg-slate-100 border-transparent text-slate-400'}`}>
            C
          </div>
          <div className="text-center">
            <div className="text-xs font-bold text-slate-700">Charlie</div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">應負擔: ${Math.round(stats.charlieTotalResponsibilityTWD).toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div className="space-y-4 px-2">
        <div className="flex items-center justify-between opacity-50 px-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            {viewUser === 'ALL' ? '完整消費清單' : `${viewUser} 的應負擔項目 (平分項已折半)`}
          </span>
          <span className="text-[10px] font-mono text-slate-400">{filteredExpenses.length} ITEMS</span>
        </div>

        <div className="space-y-3">
          {filteredExpenses.map(exp => {
            const isShared = exp.splitType === 'SHARED';
            const displayAmountJPY = (viewUser !== 'ALL' && isShared) ? exp.amountJPY / 2 : exp.amountJPY;
            const displayAmountTWD = (viewUser !== 'ALL' && isShared) ? exp.amountTWD / 2 : exp.amountTWD;

            return (
              <div key={exp.id} className="bg-white p-5 rounded-3xl border border-slate-50 shadow-sm flex items-center justify-between transition-all">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white ${exp.paidBy === 'Doris' ? 'bg-[#d3b4d3]' : 'bg-[#a1b1cb]'}`}>
                    {exp.paidBy[0]}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      {exp.description}
                      {isShared && viewUser !== 'ALL' && (
                        <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-md font-bold">50%負擔</span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-300 flex items-center gap-2 mt-1">
                      {exp.isPreTrip ? '行前' : '在地'} · {exp.paymentMethod === 'CARD' ? '刷卡' : '現金'}
                      {exp.inputCurrency === 'JPY' && (
                        <span className="font-mono opacity-60">(匯率: {exp.paidBy === 'Doris' ? data.wallet.exchangeRateDoris : data.wallet.exchangeRateCharlie})</span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-sm font-mono font-black text-slate-700">
                    NT$ {Math.round(displayAmountTWD).toLocaleString()}
                  </div>
                  {exp.inputCurrency === 'JPY' && (
                    <div className="text-[10px] text-slate-300 font-mono mt-0.5">
                      ¥ {Math.round(displayAmountJPY).toLocaleString()}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SettlementView;

import React, { useMemo, useState } from 'react';
import { AppState, Expense, User } from '../types';
import { ArrowRight, Receipt } from 'lucide-react';

interface SettlementViewProps {
  data: AppState;
}

const SOLID_COLORS = [
  'bg-[#d3b4d3]',
  'bg-[#a1b1cb]',
  'bg-[#ccdacc]',
  'bg-[#f4d8cd]',
  'bg-[#ebd3be]',
];

interface Transaction {
  from: string;
  to: string;
  amount: number;
}

const SettlementView: React.FC<SettlementViewProps> = ({ data }) => {
  const [viewUser, setViewUser] = useState<string | 'ALL'>('ALL');

  const users = data.users || ['Doris', 'Charlie'];

  const stats = useMemo(() => {
    const paidJPY: Record<string, number> = {};
    const owedJPY: Record<string, number> = {};
    
    users.forEach(u => {
      paidJPY[u] = 0;
      owedJPY[u] = 0;
    });

    data.expenses.forEach(exp => {
      const payer = exp.paidBy;
      if (!users.includes(payer)) return;
      
      paidJPY[payer] += exp.amountJPY;

      if (exp.splitType === 'SHARED') {
        const share = exp.amountJPY / users.length;
        users.forEach(u => {
          owedJPY[u] += share;
        });
      } else if (exp.splitType.startsWith('INDIVIDUAL_')) {
        const targetUser = exp.splitType.substring('INDIVIDUAL_'.length);
        if (users.includes(targetUser)) {
          owedJPY[targetUser] += exp.amountJPY;
        } else {
          owedJPY[payer] += exp.amountJPY; // fallback to payer
        }
      } else {
        const share = exp.amountJPY / users.length;
        users.forEach(u => {
          owedJPY[u] += share;
        });
      }
    });

    // Calculate transactions using debt offset algorithm
    const balances = users.map(u => ({
      user: u,
      amount: paidJPY[u] - owedJPY[u]
    }));

    const debtors = balances.filter(b => b.amount < -0.5).sort((a, b) => a.amount - b.amount);
    const creditors = balances.filter(b => b.amount > 0.5).sort((a, b) => b.amount - a.amount);

    const transactions: Transaction[] = [];
    const debtorWork = debtors.map(d => ({ ...d }));
    const creditorWork = creditors.map(c => ({ ...c }));

    let dIdx = 0;
    let cIdx = 0;

    while (dIdx < debtorWork.length && cIdx < creditorWork.length) {
      const d = debtorWork[dIdx];
      const c = creditorWork[cIdx];

      const oweAmt = -d.amount;
      const recvAmt = c.amount;
      const transfer = Math.min(oweAmt, recvAmt);

      transactions.push({
        from: d.user,
        to: c.user,
        amount: transfer
      });

      d.amount += transfer;
      c.amount -= transfer;

      if (Math.abs(d.amount) < 0.5) dIdx++;
      if (Math.abs(c.amount) < 0.5) cIdx++;
    }

    return {
      transactions,
      owedJPY,
      paidJPY,
      isSettled: transactions.length === 0
    };
  }, [data, users]);

  const filteredExpenses = useMemo(() => {
    const sorted = [...data.expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    if (viewUser === 'ALL') return sorted;
    
    return sorted.filter(exp => 
      exp.splitType === 'SHARED' || 
      exp.splitType === 'INDIVIDUAL_' + viewUser
    );
  }, [data.expenses, viewUser]);

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* 結算面板 */}
      <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#d3b4d3] to-[#a1b1cb]"></div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] text-center mb-4">
          最終結算明細 (JPY)
        </div>
        
        {!stats.isSettled ? (
          <div className="space-y-4">
            {stats.transactions.map((tx, idx) => {
              const fromIndex = users.indexOf(tx.from);
              const toIndex = users.indexOf(tx.to);
              const fromColor = SOLID_COLORS[fromIndex !== -1 ? fromIndex % SOLID_COLORS.length : 0];
              const toColor = SOLID_COLORS[toIndex !== -1 ? toIndex % SOLID_COLORS.length : 0];

              return (
                <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded-lg text-white text-xs font-bold ${fromColor}`}>
                      {tx.from}
                    </span>
                    <div className="flex flex-col items-center">
                      <span className="text-[8px] text-slate-400 font-bold">支付給</span>
                      <ArrowRight className="text-slate-300" size={14} />
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-white text-xs font-bold ${toColor}`}>
                      {tx.to}
                    </span>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-sm font-mono font-black text-slate-800">
                      ¥ {Math.round(tx.amount).toLocaleString()}
                    </div>
                  </div>
                </div>
              );
            })}
            <p className="text-[8px] text-slate-300 font-bold text-center uppercase tracking-widest mt-2">
              透過債務抵銷計算出最簡化的收付款項
            </p>
          </div>
        ) : (
          <div className="py-4 text-center">
             <div className="text-3xl mb-1">✨</div>
             <p className="text-slate-500 text-sm font-medium">目前的帳務非常完美，不需結算</p>
          </div>
        )}
      </div>

      {/* 團員選擇頭像與應負擔金額 */}
      <div className="flex flex-wrap justify-center items-center gap-4 px-4">
        {users.map((u, index) => {
          const color = SOLID_COLORS[index % SOLID_COLORS.length];
          const isSelected = viewUser === u;
          const userOwed = stats.owedJPY[u] || 0;
          return (
            <div 
              key={u}
              onClick={() => setViewUser(u)}
              className={`group flex flex-col items-center gap-2 cursor-pointer transition-all ${isSelected ? 'scale-110' : 'opacity-40 hover:opacity-75'}`}
            >
              <div className={`w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold border-2 transition-all ${isSelected ? `${color} border-white shadow-lg text-white` : 'bg-slate-100 border-transparent text-slate-400'}`}>
                {u[0]?.toUpperCase()}
              </div>
              <div className="text-center">
                <div className="text-xs font-bold text-slate-700">{u}</div>
                <div className="text-[8px] text-slate-400 font-mono mt-0.5">
                  負擔: ¥{Math.round(userOwed).toLocaleString()}
                </div>
              </div>
            </div>
          );
        })}

        <div 
          onClick={() => setViewUser('ALL')}
          className={`flex flex-col items-center gap-2 cursor-pointer transition-all ${viewUser === 'ALL' ? 'scale-100 opacity-100' : 'opacity-20 hover:opacity-50'}`}
        >
          <div className="w-10 h-10 bg-slate-800 rounded-2xl flex items-center justify-center text-white shadow-md">
            <Receipt size={16} />
          </div>
          <span className="text-[9px] font-bold text-slate-500">全部</span>
        </div>
      </div>

      {/* 明細清單 */}
      <div className="space-y-4 px-2">
        <div className="flex items-center justify-between opacity-50 px-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            {viewUser === 'ALL' ? '完整消費清單' : `${viewUser} 的應負擔項目 (${users.length}人平分項已折算)`}
          </span>
          <span className="text-[10px] font-mono text-slate-400">{filteredExpenses.length} ITEMS</span>
        </div>

        <div className="space-y-3">
          {filteredExpenses.map(exp => {
            const isShared = exp.splitType === 'SHARED';
            const displayAmountJPY = (viewUser !== 'ALL' && isShared) ? exp.amountJPY / users.length : exp.amountJPY;
            const displayAmountTWD = (viewUser !== 'ALL' && isShared) ? exp.amountTWD / users.length : exp.amountTWD;

            const paidIndex = users.indexOf(exp.paidBy);
            const avatarBg = SOLID_COLORS[paidIndex !== -1 ? paidIndex % SOLID_COLORS.length : 0];

            return (
              <div key={exp.id} className="bg-white p-5 rounded-3xl border border-slate-50 shadow-sm flex items-center justify-between transition-all">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white text-xs font-bold ${avatarBg}`}>
                    {exp.paidBy[0]?.toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      {exp.description}
                      {isShared && viewUser !== 'ALL' && (
                        <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-md font-bold">
                          {Math.round(100 / users.length)}%負擔
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-300 flex items-center gap-2 mt-1">
                      {exp.isPreTrip ? '行前' : '在地'} · {exp.paymentMethod === 'CARD' ? '刷卡' : '現金'}
                      {exp.inputCurrency === 'TWD' && (
                        <span className="font-mono opacity-60">(原始: NT${exp.amountTWD})</span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-sm font-mono font-black text-slate-700">
                    ¥ {Math.round(displayAmountJPY).toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-300 font-mono mt-0.5">
                    NT$ {Math.round(displayAmountTWD).toLocaleString()}
                  </div>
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

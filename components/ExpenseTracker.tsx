import React, { useState, useEffect } from 'react';
import { AppState, Expense, SplitType, User, PaymentMethod, Currency } from '../types';
import { Plus, Trash2, Repeat, AlertTriangle, User as UserIcon, CreditCard, Users, Calculator, PenLine, CheckCircle2, AlertCircle } from 'lucide-react';

interface ExpenseTrackerProps {
  data: AppState;
  onAddExpense: (expense: Expense) => void;
  onRemoveExpense: (id: string) => void;
}

const SOLID_COLORS = [
  'bg-[#d3b4d3]',
  'bg-[#a1b1cb]',
  'bg-[#ccdacc]',
  'bg-[#f4d8cd]',
  'bg-[#ebd3be]',
];

const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({ data, onAddExpense, onRemoveExpense }) => {
  const defaultUser = data.users && data.users.length > 0 ? data.users[0] : 'Doris';
  
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [inputCurrency, setInputCurrency] = useState<Currency>('JPY');
  const [isPreTrip, setIsPreTrip] = useState(false);
  const [paidBy, setPaidBy] = useState<User>(defaultUser);
  const [splitType, setSplitType] = useState<SplitType>('SHARED');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [date] = useState(new Date().toISOString().split('T')[0]);

  const [itemToDelete, setItemToDelete] = useState<Expense | null>(null);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [convertedAmount, setConvertedAmount] = useState<{twd: number, jpy: number}>({ twd: 0, jpy: 0 });

  // Ensure paidBy is valid when dynamic users change
  useEffect(() => {
    if (data.users && data.users.length > 0 && !data.users.includes(paidBy)) {
      setPaidBy(data.users[0]);
    }
  }, [data.users, paidBy]);

  // Keep individual split type in sync with paidBy
  useEffect(() => {
    if (splitType !== 'SHARED') {
      setSplitType('INDIVIDUAL_' + paidBy);
    }
  }, [paidBy, splitType]);

  useEffect(() => {
    if (isPreTrip) {
      setInputCurrency('TWD');
      setPaymentMethod('CARD');
    } else {
      setInputCurrency('JPY');
      setPaymentMethod('CASH');
    }
  }, [isPreTrip]);

  useEffect(() => {
    const val = parseFloat(amount);
    if (isNaN(val)) {
      setConvertedAmount({ twd: 0, jpy: 0 });
      return;
    }
    
    let rate = data.wallet?.exchangeRateCard || 0.221;
    if (paymentMethod === 'CASH' || paymentMethod === 'SUICA') {
      const uw = data.wallet?.userWallets?.[paidBy];
      rate = uw?.exchangeRate || 0.215;
    }
    
    if (inputCurrency === 'JPY') setConvertedAmount({ jpy: val, twd: Math.round(val * rate) });
    else setConvertedAmount({ twd: val, jpy: Math.round(val / rate) });
  }, [amount, inputCurrency, paidBy, paymentMethod, data.wallet]);

  const toggleExpand = (id: string) => {
    const next = new Set(expandedItems);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedItems(next);
  };

  const handleAdd = () => {
    if (!description.trim() || isNaN(parseFloat(amount))) return;
    onAddExpense({
      id: Date.now().toString(),
      date,
      description: description.trim(),
      amountJPY: convertedAmount.jpy,
      amountTWD: convertedAmount.twd,
      inputCurrency,
      paidBy,
      splitType,
      paymentMethod,
      isPreTrip,
      items: []
    });
    setDescription('');
    setAmount('');
  };

  return (
    <div className="space-y-6 pb-24">
      {itemToDelete && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setItemToDelete(null)}></div>
          <div className="bg-white rounded-[2rem] p-8 w-full max-sm relative z-10 shadow-2xl animate-scale-in border border-slate-100 text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6 mx-auto"><AlertTriangle size={32} /></div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">確認刪除支出？</h3>
            <p className="text-sm text-slate-500 mb-8 font-medium">「{itemToDelete.description}」</p>
            <div className="flex gap-3 w-full">
              <button onClick={() => setItemToDelete(null)} className="flex-1 py-4 rounded-2xl bg-slate-50 text-slate-500 font-bold">取消</button>
              <button onClick={() => { onRemoveExpense(itemToDelete.id); setItemToDelete(null); }} className="flex-1 py-4 rounded-2xl bg-red-500 text-white font-bold">刪除</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] p-6 md:p-8 border border-slate-100 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <PenLine size={20} className="text-slate-400" /> 手動記帳
          </h2>
          <div className="bg-slate-100 p-1 rounded-2xl flex items-center relative w-full sm:w-auto min-w-[200px]">
            <button onClick={() => setIsPreTrip(false)} className={`flex-1 py-2 px-4 rounded-xl text-[10px] font-black tracking-widest transition-all z-10 ${!isPreTrip ? 'text-emerald-700' : 'text-slate-400'}`}>TRAVEL</button>
            <button onClick={() => setIsPreTrip(true)} className={`flex-1 py-2 px-4 rounded-xl text-[10px] font-black tracking-widest transition-all z-10 ${isPreTrip ? 'text-indigo-700' : 'text-slate-400'}`}>PRE-TRIP</button>
            <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-xl shadow-sm transition-all duration-300 ${isPreTrip ? 'left-[calc(50%+2px)]' : 'left-1'}`}></div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1">項目說明</label>
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="一蘭拉麵、住宿..." className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-slate-200 transition-all" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1">金額 (整數)</label>
              <div className="relative">
                <input type="text" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} placeholder="0" className="w-full bg-slate-50 border-none rounded-2xl p-4 text-lg font-mono font-bold outline-none" />
                <button onClick={() => setInputCurrency(inputCurrency === 'JPY' ? 'TWD' : 'JPY')} className="absolute right-3 top-1/2 -translate-y-1/2 bg-white px-3 py-1.5 rounded-xl shadow-sm text-[10px] font-black text-indigo-600 border border-indigo-50">
                  {inputCurrency} <Repeat size={10} className="inline ml-1" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1 flex items-center gap-1"><UserIcon size={10}/> 付款人 (Paid By)</label>
              <div className="flex flex-wrap bg-slate-100 p-1 rounded-2xl gap-1">
                {(data.users || []).map(u => (
                  <button key={u} onClick={() => setPaidBy(u)} className={`flex-1 min-w-[60px] py-2 rounded-xl text-xs font-bold transition-all ${paidBy === u ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>{u}</button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1 flex items-center gap-1"><Users size={10}/> 分帳方式 (Split)</label>
              <div className="flex bg-slate-100 p-1 rounded-2xl">
                <button onClick={() => setSplitType('SHARED')} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${splitType === 'SHARED' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>👫 平分</button>
                <button onClick={() => setSplitType('INDIVIDUAL_' + paidBy)} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${splitType !== 'SHARED' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>👤 個人</button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1 flex items-center gap-1"><CreditCard size={10}/> 支付方式 (Method)</label>
              <div className="flex bg-slate-100 p-1 rounded-2xl">
                {['CASH', 'CARD', 'SUICA'].map(m => (
                  <button key={m} onClick={() => setPaymentMethod(m as PaymentMethod)} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${paymentMethod === m ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>
                    {m === 'CASH' ? '💰 現金' : m === 'CARD' ? '💳 刷卡' : '🐧 交通卡'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <button onClick={handleAdd} className="w-full bg-slate-800 text-white font-bold py-5 rounded-[1.5rem] hover:bg-black transition-all flex items-center justify-center gap-2 shadow-xl shadow-slate-200">
          <Plus size={20} /> 記錄支出
        </button>
      </div>

      <div className="space-y-3 px-2">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex justify-between px-2">
          <span>歷史記錄 (History Records)</span>
          <span>{data.expenses.length} TOTAL</span>
        </h3>
        {[...data.expenses].sort((a,b) => b.id.localeCompare(a.id)).map(exp => {
          const itemsSum = exp.items?.reduce((s, i) => s + i.subtotal, 0) || 0;
          const disc = exp.discountAmount || 0;
          const tax = exp.taxAmount || 0;
          const calcTotal = itemsSum - disc + (exp.isTaxIncluded ? 0 : tax);
          const origTotal = exp.inputCurrency === 'JPY' ? exp.amountJPY : exp.amountTWD;
          const isValid = exp.items && exp.items.length > 0 ? Math.abs(calcTotal - origTotal) < 2 : true;

          const paidIndex = data.users.indexOf(exp.paidBy);
          const avatarBg = SOLID_COLORS[paidIndex !== -1 ? paidIndex % SOLID_COLORS.length : 0];

          return (
            <div key={exp.id} className="bg-white rounded-3xl border border-slate-50 shadow-sm overflow-hidden transition-all">
              <div className="p-4 flex justify-between items-center">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0 ${avatarBg}`}>
                    {exp.paidBy[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-700 truncate flex items-center gap-2">
                      {exp.description}
                      {exp.items && exp.items.length > 0 && (
                        isValid ? <CheckCircle2 size={10} className="text-emerald-500" /> : <AlertCircle size={10} className="text-red-500" />
                      )}
                    </div>
                    <div className="text-[9px] text-slate-300 flex items-center gap-2 mt-0.5">
                      <span className="bg-slate-50 px-1 rounded">{exp.paymentMethod}</span>
                      <span>{exp.splitType === 'SHARED' ? '👫 平分' : `👤 個人 (${exp.paidBy})`}</span>
                      {exp.items && exp.items.length > 0 && (
                        <button onClick={() => toggleExpand(exp.id)} className="text-indigo-500 font-black uppercase tracking-tighter ml-1">驗證明細 {expandedItems.has(exp.id) ? '▲' : '▼'}</button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right ml-4">
                  <div className="text-xs font-bold text-slate-700 font-mono">
                    {exp.inputCurrency === 'JPY' ? '¥' : '$'}{origTotal.toLocaleString()}
                  </div>
                </div>
                <button onClick={() => setItemToDelete(exp)} className="text-slate-200 hover:text-red-400 p-2 ml-1"><Trash2 size={14} /></button>
              </div>

              {expandedItems.has(exp.id) && exp.items && exp.items.length > 0 && (
                <div className="px-4 pb-4 animate-fade-in">
                  <div className="bg-slate-900 rounded-2xl p-4 text-white/90 font-mono text-[10px]">
                    <p className="text-[8px] font-black text-white/40 uppercase tracking-widest mb-2 flex items-center gap-1">
                      <Calculator size={8} /> Mathematical Verification
                    </p>
                    <div className="space-y-1">
                      {exp.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span className="opacity-50 truncate pr-2">{item.name} x{item.quantity}</span>
                          <span>{item.subtotal.toLocaleString()}</span>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-white/10">
                        <div className="flex justify-between text-red-400"><span>- 折扣 (Discount)</span><span>{disc.toLocaleString()}</span></div>
                        <div className={`flex justify-between ${exp.isTaxIncluded ? 'opacity-40' : 'text-emerald-400 font-bold'}`}>
                          <span>{exp.isTaxIncluded ? '+ 稅金 (已內含)' : '+ 稅金 (外加)'}</span>
                          <span>{exp.isTaxIncluded ? '0' : tax.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between pt-2 mt-1 border-t border-white/20 font-black text-xs">
                          <span className="text-white/60">計算結果 (Calculated)</span>
                          <span className={isValid ? 'text-emerald-400' : 'text-red-400'}>{calcTotal.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between opacity-40 text-[9px]">
                          <span>發票總額 (Receipt)</span>
                          <span>{origTotal.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ExpenseTracker;

import React, { useState, useEffect } from 'react';
import { AppState, Expense, SplitType, User } from '../types';
import { Plus, AlertTriangle } from 'lucide-react';

interface PreTripTrackerProps {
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

const PreTripTracker: React.FC<PreTripTrackerProps> = ({ data, onAddExpense, onRemoveExpense }) => {
  const defaultUser = data.users && data.users.length > 0 ? data.users[0] : 'Doris';

  const [description, setDescription] = useState('');
  const [amountTWD, setAmountTWD] = useState('');
  const [paidBy, setPaidBy] = useState<User>(defaultUser);
  const [splitType, setSplitType] = useState<SplitType>('SHARED');
  
  const [itemToDelete, setItemToDelete] = useState<Expense | null>(null);
  
  const preTripExpenses = data.expenses.filter(e => e.isPreTrip);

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

  const handleAdd = () => {
    const numTWD = parseFloat(amountTWD);
    if (!description.trim() || isNaN(numTWD)) return;
    
    onAddExpense({
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      description: description.trim(),
      amountJPY: 0,
      amountTWD: numTWD,
      inputCurrency: 'TWD',
      paidBy,
      splitType,
      paymentMethod: 'CARD',
      isPreTrip: true,
    });
    
    setDescription('');
    setAmountTWD('');
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      onRemoveExpense(itemToDelete.id);
      setItemToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 刪除確認彈窗 */}
      {itemToDelete && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setItemToDelete(null)}></div>
          <div className="bg-white rounded-[2rem] p-8 w-full max-w-sm relative z-10 shadow-2xl animate-scale-in border border-slate-100">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">確認刪除行前支出？</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-8">
                確定刪除「<span className="font-bold text-slate-700">{itemToDelete.description}</span>」這筆 
                <span className="font-mono font-bold text-slate-800 mx-1">
                  NT${itemToDelete.amountTWD.toLocaleString()}
                </span> 
                的消費嗎？
              </p>
              
              <div className="flex gap-3 w-full">
                <button onClick={() => setItemToDelete(null)} className="flex-1 py-4 rounded-2xl bg-slate-50 text-slate-500 font-bold">取消</button>
                <button onClick={confirmDelete} className="flex-1 py-4 rounded-2xl bg-red-500 text-white font-bold shadow-lg shadow-red-200">確認刪除</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-800">✈️ 行前支出</h2>
        
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input 
              type="text" 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              placeholder="項目說明" 
              className="bg-slate-50 border-none rounded-xl p-3 text-sm outline-none" 
            />
            <input 
              type="text" 
              inputMode="numeric"
              value={amountTWD} 
              onChange={(e) => setAmountTWD(e.target.value.replace(/\D/g, ''))} 
              placeholder="台幣 NT$ (整數)" 
              className="bg-slate-50 border-none rounded-xl p-3 text-sm font-mono outline-none" 
            />
          </div>
          
          <div className="flex flex-wrap bg-slate-50 rounded-xl p-1 gap-1">
            {(data.users || []).map(u => (
              <button key={u} onClick={() => setPaidBy(u)} className={`flex-1 min-w-[60px] py-2 rounded-lg text-[10px] font-bold transition-all ${paidBy === u ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>{u}</button>
            ))}
          </div>

          <div className="flex gap-2">
            <button onClick={() => setSplitType('SHARED')} className={`flex-1 py-3 rounded-xl border text-xs font-bold transition-all ${splitType === 'SHARED' ? 'bg-slate-800 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-400'}`}>👫 平分</button>
            <button onClick={() => setSplitType('INDIVIDUAL_' + paidBy)} className={`flex-1 py-3 rounded-xl border text-xs font-bold transition-all ${splitType !== 'SHARED' ? 'bg-slate-800 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-400'}`}>👤 個人負擔</button>
          </div>

          <button onClick={handleAdd} className="w-full bg-slate-800 text-white font-bold py-3.5 rounded-xl hover:bg-black transition-all flex items-center justify-center gap-2">
            <Plus size={18} /> 加入清單
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {preTripExpenses.map(item => {
          const paidIndex = data.users.indexOf(item.paidBy);
          const avatarBg = SOLID_COLORS[paidIndex !== -1 ? paidIndex % SOLID_COLORS.length : 0];
          
          return (
            <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-50 flex justify-between items-center group shadow-sm transition-all">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-[10px] font-bold shrink-0 ${avatarBg}`}>
                  {item.paidBy[0]?.toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-700">{item.description}</div>
                  <div className="text-[10px] text-slate-400">{item.splitType === 'SHARED' ? '平分' : `個人 (${item.paidBy})`}</div>
                </div>
              </div>

              <div className="text-right flex items-center gap-4">
                <div className="text-sm font-bold text-slate-600 font-mono">NT${item.amountTWD.toLocaleString()}</div>
                <button onClick={() => setItemToDelete(item)} className="text-slate-200 hover:text-red-400 transition-colors p-2">✕</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PreTripTracker;

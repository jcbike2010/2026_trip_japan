import React, { useState } from 'react';
import { AppState, Budget, SplitType, Currency } from '../types';
import { Plus, Trash2, Tag, Check, AlertTriangle } from 'lucide-react';

interface BudgetPlannerProps {
  data: AppState;
  onAddBudget: (budget: Budget) => void;
  onRemoveBudget: (id: string) => void;
}

const BudgetPlanner: React.FC<BudgetPlannerProps> = ({ data, onAddBudget, onRemoveBudget }) => {
  const [newItem, setNewItem] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<Currency>('JPY');
  const [splitType, setSplitType] = useState<string>('SHARED');

  const [itemToDelete, setItemToDelete] = useState<Budget | null>(null);

  const handleAdd = () => {
    if (!newItem || !amount) return;
    const numAmount = parseFloat(amount);
    
    // Calculate exchange rate based on split type
    const users = data.users || ['Doris', 'Charlie'];
    const rates = users.map(u => data.wallet?.userWallets?.[u]?.exchangeRate ?? 0.215);
    const avgRate = rates.length > 0 ? rates.reduce((sum, r) => sum + r, 0) / rates.length : 0.215;
    
    let rate = avgRate;
    if (splitType.startsWith('INDIVIDUAL_')) {
      const user = splitType.substring('INDIVIDUAL_'.length);
      rate = data.wallet?.userWallets?.[user]?.exchangeRate ?? avgRate;
    }

    const finalJPY = currency === 'JPY' ? numAmount : Math.round(numAmount / rate);
    const finalTWD = currency === 'TWD' ? numAmount : Math.round(numAmount * rate);

    onAddBudget({
      id: Date.now().toString(),
      item: newItem,
      amountJPY: finalJPY,
      amountTWD: finalTWD,
      inputCurrency: currency,
      splitType,
    });
    setNewItem('');
    setAmount('');
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      onRemoveBudget(itemToDelete.id);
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
              <h3 className="text-xl font-bold text-slate-800 mb-2">確認刪除預算項目？</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-8">
                確定刪除「<span className="font-bold text-slate-700">{itemToDelete.item}</span>」這筆 
                <span className="font-mono font-bold text-slate-800 mx-1">
                  {itemToDelete.inputCurrency === 'JPY' ? `¥${itemToDelete.amountJPY.toLocaleString()}` : `NT$${itemToDelete.amountTWD.toLocaleString()}`}
                </span> 
                的預算嗎？
              </p>
              
              <div className="flex gap-3 w-full">
                <button onClick={() => setItemToDelete(null)} className="flex-1 py-4 rounded-2xl bg-slate-50 text-slate-500 font-bold">取消</button>
                <button onClick={confirmDelete} className="flex-1 py-4 rounded-2xl bg-red-500 text-white font-bold shadow-lg shadow-red-200">確認刪除</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-black/5 space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2"><Plus size={20} className="text-[#8da392]" /> 預算規劃</h2>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-1">
             <label className="text-[10px] text-gray-400 block ml-1 mb-1">預算金額 (整數)</label>
             <div className="flex gap-1 items-center bg-gray-50 rounded-2xl px-3">
                <button onClick={() => setCurrency(currency === 'JPY' ? 'TWD' : 'JPY')} className="text-xs font-bold text-[#8da392]">{currency === 'JPY' ? '¥' : '$'}</button>
                <input 
                  type="text" 
                  inputMode="numeric"
                  value={amount} 
                  onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} 
                  placeholder="0" 
                  className="w-full bg-transparent border-none p-3 font-mono font-bold outline-none" 
                />
             </div>
          </div>
          <div className="col-span-1">
             <label className="text-[10px] text-gray-400 block ml-1 mb-1">項目</label>
             <input type="text" value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="如: 住宿預估" className="w-full bg-gray-50 border-none rounded-2xl p-3 outline-none" />
          </div>
        </div>

        <div>
          <label className="text-[10px] text-gray-400 block ml-1 mb-1">分配方式</label>
          <select value={splitType} onChange={(e) => setSplitType(e.target.value)} className="w-full bg-gray-50 border-none rounded-2xl p-3 text-sm outline-none">
            <option value="SHARED">共同平分</option>
            {(data.users || []).map(u => (
              <option key={u} value={'INDIVIDUAL_' + u}>{u} 自付</option>
            ))}
          </select>
        </div>

        <button onClick={handleAdd} className="w-full bg-[#ccdacc] text-gray-700 font-bold py-3.5 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition hover:brightness-95">
          加入預算 <Check size={18} />
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-xs font-bold text-gray-400">預算列表 List</h3>
          <div className="text-right">
             <span className="text-xs font-bold text-gray-700 block font-mono">Total: NT${data.budgets.reduce((a, b) => a + b.amountTWD, 0).toLocaleString()}</span>
             <span className="text-[9px] text-gray-400 block font-mono">¥{data.budgets.reduce((a, b) => a + b.amountJPY, 0).toLocaleString()}</span>
          </div>
        </div>
        
        {data.budgets.map(item => (
          <div key={item.id} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex justify-between items-center group relative overflow-hidden transition-all">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-[#ccdacc]/20 flex items-center justify-center text-[#8da392]">
                <Tag size={18} />
              </div>
              <div>
                <span className="font-bold text-gray-700 text-sm">{item.item}</span>
                <div className="text-[10px] text-gray-400">
                   {item.splitType === 'SHARED' ? '平分' : `個人 (${item.splitType.substring('INDIVIDUAL_'.length)})`}
                </div>
              </div>
            </div>

            <div className="text-right flex items-center gap-4">
              <div>
                <div className="font-bold text-gray-700 font-mono">¥{item.amountJPY.toLocaleString()}</div>
                <div className="text-[10px] text-gray-400 font-mono">NT${item.amountTWD.toLocaleString()}</div>
              </div>
              <button onClick={() => setItemToDelete(item)} className="text-slate-200 hover:text-red-400 transition-colors p-2">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BudgetPlanner;

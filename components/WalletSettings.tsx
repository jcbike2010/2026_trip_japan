import React, { useState, useEffect } from 'react';
import { Wallet, UserWallet } from '../types';
import { Save, Plus, Trash2 } from 'lucide-react';

interface WalletSettingsProps {
  users: string[];
  wallet: Wallet;
  onUpdateUsers: (users: string[]) => void;
  onUpdateWallet: (wallet: Wallet) => void;
}

const PASTEL_COLORS = [
  { border: 'border-[#d3b4d3]/20', bg: 'bg-[#d3b4d3]/5', text: 'text-[#d3b4d3]' },
  { border: 'border-[#a1b1cb]/20', bg: 'bg-[#a1b1cb]/5', text: 'text-[#a1b1cb]' },
  { border: 'border-[#ccdacc]/20', bg: 'bg-[#ccdacc]/5', text: 'text-[#8ba78b]' },
  { border: 'border-[#f4d8cd]/20', bg: 'bg-[#f4d8cd]/5', text: 'text-[#dca08a]' },
  { border: 'border-[#ebd3be]/20', bg: 'bg-[#ebd3be]/5', text: 'text-[#caa27b]' },
];

const WalletSettings: React.FC<WalletSettingsProps> = ({ users, wallet, onUpdateUsers, onUpdateWallet }) => {
  const [localUsers, setLocalUsers] = useState<string[]>(users);
  const [localWallets, setLocalWallets] = useState<Record<string, { cashJPY: string; suicaJPY: string; exchangeRate: string }>>({});
  const [localCardRate, setLocalCardRate] = useState((wallet?.exchangeRateCard ?? 0.22).toString());
  const [newUserName, setNewUserName] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setLocalUsers(users);
    const wallets: Record<string, { cashJPY: string; suicaJPY: string; exchangeRate: string }> = {};
    users.forEach(u => {
      const uw = wallet?.userWallets?.[u];
      wallets[u] = {
        cashJPY: (uw?.cashJPY ?? 0).toString(),
        suicaJPY: (uw?.suicaJPY ?? 0).toString(),
        exchangeRate: (uw?.exchangeRate ?? 0.215).toString(),
      };
    });
    setLocalWallets(wallets);
    setLocalCardRate((wallet?.exchangeRateCard ?? 0.22).toString());
    setHasChanges(false);
  }, [users, wallet]);

  const handleWalletChange = (user: string, key: 'cashJPY' | 'suicaJPY' | 'exchangeRate', value: string) => {
    const sanitized = key === 'exchangeRate' ? value.replace(/[^0-9.]/g, '') : value.replace(/\D/g, '');
    setLocalWallets(prev => ({
      ...prev,
      [user]: {
        ...prev[user],
        [key]: sanitized
      }
    }));
    setHasChanges(true);
  };

  const handleCardRateChange = (value: string) => {
    const sanitized = value.replace(/[^0-9.]/g, '');
    setLocalCardRate(sanitized);
    setHasChanges(true);
  };

  const handleAddUser = () => {
    const trimmed = newUserName.trim();
    if (!trimmed) return;
    if (localUsers.includes(trimmed)) {
      alert('已存在相同名字的團員！');
      return;
    }
    const updatedUsers = [...localUsers, trimmed];
    setLocalUsers(updatedUsers);
    setLocalWallets(prev => ({
      ...prev,
      [trimmed]: { cashJPY: '50000', suicaJPY: '5000', exchangeRate: '0.215' }
    }));
    setNewUserName('');
    setHasChanges(true);
  };

  const handleRemoveUser = (user: string) => {
    if (localUsers.length <= 1) {
      alert('至少需要保留一位團員進行記帳！');
      return;
    }
    if (window.confirm(`確定要刪除團員「${user}」嗎？該團員的錢包設定將會被移除。`)) {
      const updatedUsers = localUsers.filter(u => u !== user);
      setLocalUsers(updatedUsers);
      const updatedWallets = { ...localWallets };
      delete updatedWallets[user];
      setLocalWallets(updatedWallets);
      setHasChanges(true);
    }
  };

  const handleSave = () => {
    onUpdateUsers(localUsers);
    
    const userWallets: Record<string, UserWallet> = {};
    localUsers.forEach(u => {
      const lw = localWallets[u] || { cashJPY: '0', suicaJPY: '0', exchangeRate: '0.215' };
      userWallets[u] = {
        cashJPY: parseFloat(lw.cashJPY) || 0,
        suicaJPY: parseFloat(lw.suicaJPY) || 0,
        exchangeRate: parseFloat(lw.exchangeRate) || 0.215,
      };
    });

    onUpdateWallet({
      userWallets,
      exchangeRateCard: parseFloat(localCardRate) || 0.221,
    });
    
    setHasChanges(false);
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-black/5 space-y-6">
      <div>
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-4">
          👥 團員名單管理
        </h3>
        
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="輸入新團員姓名"
            value={newUserName}
            onChange={(e) => setNewUserName(e.target.value)}
            className="flex-1 bg-slate-50 border border-gray-100 rounded-xl px-4 py-2 text-xs outline-none focus:border-slate-300 transition-all"
            onKeyDown={(e) => e.key === 'Enter' && handleAddUser()}
          />
          <button
            onClick={handleAddUser}
            className="bg-slate-800 text-white hover:bg-black p-2 rounded-xl flex items-center justify-center transition-all"
          >
            <Plus size={18} />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {localUsers.map((u) => (
            <div
              key={u}
              className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2"
            >
              <span>{u}</span>
              <button
                onClick={() => handleRemoveUser(u)}
                className="text-slate-400 hover:text-red-500 transition-all"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <hr className="border-slate-100" />

      <div>
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-4">
          💰 錢包與匯率初始化
        </h3>

        <div className="space-y-4">
          <div className="p-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500">💳 信用卡 / 通用匯率</span>
            <div className="w-28">
              <input
                type="text"
                value={localCardRate}
                onChange={(e) => handleCardRateChange(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-lg p-2 font-mono text-[11px] text-right outline-none focus:border-slate-300"
              />
            </div>
          </div>

          {localUsers.map((u, index) => {
            const color = PASTEL_COLORS[index % PASTEL_COLORS.length];
            const uw = localWallets[u] || { cashJPY: '0', suicaJPY: '0', exchangeRate: '0.215' };
            return (
              <div key={u} className={`space-y-3 p-4 rounded-2xl border ${color.border} ${color.bg}`}>
                <p className={`text-[10px] font-bold ${color.text} uppercase tracking-widest`}>
                  {u} 的錢包
                </p>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[8px] text-gray-400 block mb-1">個人匯率</label>
                    <input
                      type="text"
                      value={uw.exchangeRate}
                      onChange={(e) => handleWalletChange(u, 'exchangeRate', e.target.value)}
                      className="w-full bg-white border border-gray-100 rounded-lg p-2 font-mono text-[11px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[8px] text-gray-400 block mb-1">現金 (JPY)</label>
                    <input
                      type="text"
                      value={uw.cashJPY}
                      onChange={(e) => handleWalletChange(u, 'cashJPY', e.target.value)}
                      className="w-full bg-white border border-gray-100 rounded-lg p-2 font-mono text-[11px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[8px] text-gray-400 block mb-1">西瓜卡 (JPY)</label>
                    <input
                      type="text"
                      value={uw.suicaJPY}
                      onChange={(e) => handleWalletChange(u, 'suicaJPY', e.target.value)}
                      className="w-full bg-white border border-gray-100 rounded-lg p-2 font-mono text-[11px] outline-none"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={!hasChanges}
        className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 shadow-sm ${
          hasChanges ? 'bg-gray-800 text-white hover:bg-black' : 'bg-gray-50 text-gray-300'
        }`}
      >
        <Save size={18} /> 儲存變更設定
      </button>
    </div>
  );
};

export default WalletSettings;

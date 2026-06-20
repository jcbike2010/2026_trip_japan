import React, { useMemo, useState } from 'react';
import { AppState } from '../types';
import { APP_CONFIG } from '../config';
import { 
  Database, CloudOff, RefreshCw, Wallet as WalletIcon, CreditCard, 
  Coins, Info, Lock, Unlock, Eye, EyeOff, ShieldAlert, Zap, 
  CircleDollarSign, CheckCircle2, AlertCircle, ShieldCheck, 
  LockKeyhole, Map as MapIcon, CalendarRange, EyeClosed
} from 'lucide-react';

interface DashboardProps { 
  data: AppState; 
  onSync?: () => void;
  isSyncing?: boolean;
  lastSyncTime?: string;
  onUpdateAccessKey?: (key: string) => void;
}

const PASTEL_COLORS = [
  { bg: 'bg-[#d3b4d3]', text: 'text-[#d3b4d3]' },
  { bg: 'bg-[#a1b1cb]', text: 'text-[#a1b1cb]' },
  { bg: 'bg-[#ccdacc]', text: 'text-[#8ba78b]' },
  { bg: 'bg-[#f4d8cd]', text: 'text-[#dca08a]' },
  { bg: 'bg-[#ebd3be]', text: 'text-[#caa27b]' },
];

const Dashboard: React.FC<DashboardProps> = ({ data, onSync, isSyncing, lastSyncTime, onUpdateAccessKey }) => {
  const isCloudConnected = APP_CONFIG.HAS_FIREBASE;
  const [showKey, setShowKey] = useState(false);
  const [localKey, setLocalKey] = useState(data.accessKey || '');
  const [isKeyDirty, setIsKeyDirty] = useState(false);

  React.useEffect(() => {
    if (!isKeyDirty) {
      setLocalKey(data.accessKey || '');
    }
  }, [data.accessKey, isKeyDirty]);

  const handleKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalKey(e.target.value);
    setIsKeyDirty(true);
  };

  const handleKeySubmit = () => {
    if (onUpdateAccessKey) {
      onUpdateAccessKey(localKey);
      setIsKeyDirty(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleKeySubmit();
    }
  };

  const userCashStatus = useMemo(() => {
    const result: Record<string, { cashRem: number; suicaRem: number }> = {};
    (data.users || []).forEach(u => {
      const cashSpent = data.expenses
        .filter(exp => exp.paidBy === u && exp.paymentMethod === 'CASH')
        .reduce((sum, exp) => sum + exp.amountJPY, 0);
      const suicaSpent = data.expenses
        .filter(exp => exp.paidBy === u && exp.paymentMethod === 'SUICA')
        .reduce((sum, exp) => sum + exp.amountJPY, 0);
      
      const uw = data.wallet?.userWallets?.[u] || { cashJPY: 0, suicaJPY: 0 };
      result[u] = {
        cashRem: (uw.cashJPY || 0) - cashSpent,
        suicaRem: (uw.suicaJPY || 0) - suicaSpent,
      };
    });
    return result;
  }, [data]);

  return (
    <div className="space-y-6">
      {/* Security Audit Panel */}
      <div className="bg-slate-900 rounded-[2rem] p-6 text-white overflow-hidden relative shadow-2xl">
        <ShieldCheck className="absolute right-[-10px] top-[-10px] text-white/5" size={120} />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-300">Privacy & Security Audit</h3>
            <div className="flex items-center gap-2">
               <span className="text-[8px] font-black bg-white/10 text-white/60 px-2 py-1 rounded-md uppercase">Vercel Mode</span>
               {APP_CONFIG.HAS_API_KEY && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>}
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${APP_CONFIG.HAS_API_KEY ? 'text-emerald-400' : 'text-amber-400'}`}>
                  <LockKeyhole size={16} />
                </div>
                <div>
                  <div className="text-[10px] font-bold">API Environment Variables</div>
                  <div className="text-[9px] text-white/40">是否已從加密環境變數讀取</div>
                </div>
              </div>
              {APP_CONFIG.HAS_API_KEY ? <CheckCircle2 size={16} className="text-emerald-400" /> : <AlertCircle size={16} className="text-amber-400" />}
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl text-indigo-400">
                  <MapIcon size={16} />
                </div>
                <div>
                  <div className="text-[10px] font-bold">Itinerary Data Privacy</div>
                  <div className="text-[9px] text-white/40">包含行程規畫與住宿資訊</div>
                </div>
              </div>
              <span className="text-[8px] font-black bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded-md">PRIVATE REPO RECOMMENDED</span>
            </div>
          </div>

          {!APP_CONFIG.HAS_API_KEY && (
            <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
              <p className="text-[10px] text-amber-200 leading-relaxed">
                <span className="font-bold">⚠️ 注意：</span> 尚未偵測到 API_KEY。如果您在本地開發，請建立 <code className="bg-black/20 px-1">.env</code> 檔案；若已部署，請於 Vercel 的 Environment Variables 中設定。
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Cloud Sync Status */}
      <div className={`p-5 rounded-[1.5rem] border flex flex-col gap-4 transition-all ${isCloudConnected ? 'bg-white border-slate-100 shadow-sm' : 'bg-amber-50 border-amber-100'}`}>
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isCloudConnected ? 'bg-emerald-50 text-emerald-500' : 'bg-amber-100 text-amber-500'}`}>
                {isCloudConnected ? <Database size={18} /> : <CloudOff size={18} />}
              </div>
              <div>
                <div className="text-[10px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                  {isCloudConnected ? 'Cloud Sync Mode' : 'Standalone Mode'}
                  {data.accessKey ? <Lock size={12} className="text-emerald-500" /> : <Unlock size={12} className="text-amber-400" />}
                </div>
                {isCloudConnected && (
                  <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                    連線狀態: {lastSyncTime ? <span className="text-emerald-500">已同步</span> : <span className="text-amber-500">等待驗證</span>}
                    {lastSyncTime && <span className="text-[9px] font-mono ml-2 opacity-50">{lastSyncTime}</span>}
                  </div>
                )}
              </div>
            </div>
            {isCloudConnected && onSync && (
              <button onClick={onSync} disabled={isSyncing} className="p-3 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-all">
                <RefreshCw size={16} className={isSyncing ? 'animate-spin' : ''} />
              </button>
            )}
        </div>

        {/* Cost Monitor */}
        <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-black text-emerald-800 uppercase tracking-widest flex items-center gap-2">
              <CircleDollarSign size={14} /> 成本監控 (Free Tier Status)
            </h4>
            <span className="text-[9px] font-black bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full uppercase">100% Free</span>
          </div>
          <p className="text-[10px] text-emerald-700/70 leading-relaxed">
            本 App 使用 <b>Gemini Flash</b> 免費層級。只要不綁定信用卡，Google 絕不會向您收費。
            <br/><span className="italic opacity-80">限制：每日 1,500 次辨識，對旅行記帳絕對充足。</span>
          </p>
        </div>

        {/* Access Key Missing Alert */}
        {!data.accessKey && isCloudConnected && (
            <div className="bg-amber-100/50 p-4 rounded-2xl flex items-start gap-3 border border-amber-200 animate-pulse">
                <ShieldAlert className="text-amber-600 shrink-0 mt-0.5" size={16} />
                <div className="space-y-1">
                    <p className="text-[11px] font-black text-amber-900 uppercase tracking-tight">尚未設定旅程暗號</p>
                    <p className="text-[10px] text-amber-700 leading-relaxed font-medium">目前任何人開啟網址都能看到您的資料範本。請設定暗號以啟動與其他團員的私密同步。</p>
                </div>
            </div>
        )}

        {/* Access Key Input */}
        <div className="bg-slate-50 p-4 rounded-2xl space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Lock size={12} /> 旅程暗號 (Access Key)
            </label>
            <button onClick={() => setShowKey(!showKey)} className="text-slate-300 hover:text-slate-600 transition-colors">
              {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input 
                type={showKey ? "text" : "password"}
                value={localKey}
                onChange={handleKeyChange}
                onKeyDown={handleKeyDown}
                placeholder="與團員約定的密語 (例如: fuji2026)"
                className="w-full bg-white border border-slate-100 rounded-xl px-4 py-3 text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-100 transition-all shadow-inner"
              />
              {!showKey && localKey && <EyeClosed className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-200" size={16} />}
            </div>
            <button 
              onClick={handleKeySubmit}
              disabled={!isKeyDirty}
              className={`px-4 py-2 rounded-xl font-bold text-xs transition-all shadow-sm ${isKeyDirty 
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
            >
              {isKeyDirty ? '儲存' : '已儲存'}
            </button>
          </div>
          {isKeyDirty && (
             <p className="text-[10px] text-amber-600 font-bold px-1">⚠️ 您已修改暗號，請點擊「儲存」以切換帳戶並下載資料。</p>
          )}
        </div>
      </div>

      {/* Wallet Status Dashboard */}
      <div className="bg-slate-800 rounded-[2.5rem] p-8 text-white shadow-xl shadow-slate-200 relative overflow-hidden">
        <WalletIcon className="absolute top-[-10px] right-[-10px] text-white/5" size={120} />
        <h3 className="text-[10px] text-white/40 uppercase font-black tracking-widest mb-8">Wallets Status (JPY)</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 relative z-10">
          {(data.users || []).map((u, index) => {
            const color = PASTEL_COLORS[index % PASTEL_COLORS.length];
            const status = userCashStatus[u] || { cashRem: 0, suicaRem: 0 };
            return (
              <div key={u} className={`space-y-4 ${index > 0 ? 'border-l border-white/10 pl-6' : ''}`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-6 h-6 rounded-full ${color.bg} flex items-center justify-center text-[10px] font-bold text-slate-800`}>
                    {u[0].toUpperCase()}
                  </div>
                  <span className="text-[10px] text-white/60 font-bold uppercase tracking-wider">{u}</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="text-[8px] text-white/30 uppercase font-bold mb-1 flex items-center gap-1"><Coins size={8}/> Cash</div>
                    <div className="text-xl font-mono font-black">¥{Math.round(status.cashRem).toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-[8px] text-white/30 uppercase font-bold mb-1 flex items-center gap-1"><CreditCard size={8}/> Suica</div>
                    <div className="text-xl font-mono font-black text-emerald-400">¥{Math.round(status.suicaRem).toLocaleString()}</div>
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

export default Dashboard;


import React, { useState, useEffect } from 'react';
import { Wallet } from '../types';
import { Save } from 'lucide-react';

interface WalletSettingsProps {
  wallet: Wallet;
  onUpdate: (wallet: Wallet) => void;
}

const WalletSettings: React.FC<WalletSettingsProps> = ({ wallet, onUpdate }) => {
  const [localInputs, setLocalInputs] = useState(() => ({
    cashDorisJPY: (wallet?.cashDorisJPY ?? 0).toString(),
    cashCharlieJPY: (wallet?.cashCharlieJPY ?? 0).toString(),
    suicaDorisJPY: (wallet?.suicaDorisJPY ?? 0).toString(),
    suicaCharlieJPY: (wallet?.suicaCharlieJPY ?? 0).toString(),
    exchangeRateDoris: (wallet?.exchangeRateDoris ?? 0.21).toString(),
    exchangeRateCharlie: (wallet?.exchangeRateCharlie ?? 0.21).toString(),
    exchangeRateCard: (wallet?.exchangeRateCard ?? 0.22).toString(),
  }));

  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (!hasChanges) {
      setLocalInputs({
        cashDorisJPY: (wallet?.cashDorisJPY ?? 0).toString(),
        cashCharlieJPY: (wallet?.cashCharlieJPY ?? 0).toString(),
        suicaDorisJPY: (wallet?.suicaDorisJPY ?? 0).toString(),
        suicaCharlieJPY: (wallet?.suicaCharlieJPY ?? 0).toString(),
        exchangeRateDoris: (wallet?.exchangeRateDoris ?? 0.21).toString(),
        exchangeRateCharlie: (wallet?.exchangeRateCharlie ?? 0.21).toString(),
        exchangeRateCard: (wallet?.exchangeRateCard ?? 0.22).toString(),
      });
    }
  }, [wallet, hasChanges]);

  const handleInputChange = (key: keyof typeof localInputs, value: string) => {
    const sanitized = value.replace(/[^0-9.]/g, '');
    setLocalInputs(prev => ({ ...prev, [key]: sanitized }));
    setHasChanges(true);
  };

  const handleSave = () => {
    onUpdate({
      cashDorisJPY: parseFloat(localInputs.cashDorisJPY) || 0,
      cashCharlieJPY: parseFloat(localInputs.cashCharlieJPY) || 0,
      suicaDorisJPY: parseFloat(localInputs.suicaDorisJPY) || 0,
      suicaCharlieJPY: parseFloat(localInputs.suicaCharlieJPY) || 0,
      exchangeRateDoris: parseFloat(localInputs.exchangeRateDoris) || 0,
      exchangeRateCharlie: parseFloat(localInputs.exchangeRateCharlie) || 0,
      exchangeRateCard: parseFloat(localInputs.exchangeRateCard) || 0,
    });
    setHasChanges(false);
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-black/5 space-y-6">
      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
        錢包與匯率初始化
      </h3>

      <div className="space-y-6">
        {/* Doris */}
        <div className="space-y-3 p-4 rounded-2xl border border-[#d3b4d3]/20 bg-[#d3b4d3]/5">
          <p className="text-[10px] font-bold text-[#d3b4d3] uppercase tracking-widest">Doris 錢包</p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[8px] text-gray-400 block mb-1">匯率</label>
              <input type="text" value={localInputs.exchangeRateDoris} onChange={(e) => handleInputChange('exchangeRateDoris', e.target.value)} className="w-full bg-white border border-gray-100 rounded-lg p-2 font-mono text-[11px] outline-none" />
            </div>
            <div>
              <label className="text-[8px] text-gray-400 block mb-1">現金 (JPY)</label>
              <input type="text" value={localInputs.cashDorisJPY} onChange={(e) => handleInputChange('cashDorisJPY', e.target.value.replace(/\D/g, ''))} className="w-full bg-white border border-gray-100 rounded-lg p-2 font-mono text-[11px] outline-none" />
            </div>
            <div>
              <label className="text-[8px] text-gray-400 block mb-1">西瓜卡 (JPY)</label>
              <input type="text" value={localInputs.suicaDorisJPY} onChange={(e) => handleInputChange('suicaDorisJPY', e.target.value.replace(/\D/g, ''))} className="w-full bg-white border border-gray-100 rounded-lg p-2 font-mono text-[11px] outline-none" />
            </div>
          </div>
        </div>

        {/* Charlie */}
        <div className="space-y-3 p-4 rounded-2xl border border-[#a1b1cb]/20 bg-[#a1b1cb]/5">
          <p className="text-[10px] font-bold text-[#a1b1cb] uppercase tracking-widest">Charlie 錢包</p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[8px] text-gray-400 block mb-1">匯率</label>
              <input type="text" value={localInputs.exchangeRateCharlie} onChange={(e) => handleInputChange('exchangeRateCharlie', e.target.value)} className="w-full bg-white border border-gray-100 rounded-lg p-2 font-mono text-[11px] outline-none" />
            </div>
            <div>
              <label className="text-[8px] text-gray-400 block mb-1">現金 (JPY)</label>
              <input type="text" value={localInputs.cashCharlieJPY} onChange={(e) => handleInputChange('cashCharlieJPY', e.target.value.replace(/\D/g, ''))} className="w-full bg-white border border-gray-100 rounded-lg p-2 font-mono text-[11px] outline-none" />
            </div>
            <div>
              <label className="text-[8px] text-gray-400 block mb-1">西瓜卡 (JPY)</label>
              <input type="text" value={localInputs.suicaCharlieJPY} onChange={(e) => handleInputChange('suicaCharlieJPY', e.target.value.replace(/\D/g, ''))} className="w-full bg-white border border-gray-100 rounded-lg p-2 font-mono text-[11px] outline-none" />
            </div>
          </div>
        </div>
      </div>

      <button onClick={handleSave} disabled={!hasChanges} className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 shadow-sm ${hasChanges ? 'bg-gray-800 text-white hover:bg-black' : 'bg-gray-50 text-gray-300'}`}>
        <Save size={18} /> 儲存錢包設定
      </button>
    </div>
  );
};

export default WalletSettings;

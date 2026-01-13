
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, Expense, Wallet, WishlistItem, WishlistLocation } from './types';
import Dashboard from './components/Dashboard';
import ExpenseTracker from './components/ExpenseTracker';
import WalletSettings from './components/WalletSettings';
import SettlementView from './components/SettlementView';
import ReceiptScanner from './components/ReceiptScanner';
import Wishlist from './components/Wishlist';
import ItineraryView from './components/ItineraryView'; 
import TripBooklet from './components/TripBooklet';
import { APP_CONFIG } from './config';
import { sheetsService } from './services/sheetsService';
import { Heart, Wallet as WalletIcon, Sparkles, Users, Settings, Map as MapIcon, BookOpen, Cloud, CloudOff, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';

const INITIAL_STATE: AppState = {
  expenses: [],
  budgets: [],
  wishlistItems: [],
  wishlistLocations: [{ id: 'default', name: '一般/未分類' }],
  wallet: {
    cashDorisJPY: 50000,
    cashCharlieJPY: 50000,
    suicaDorisJPY: 5000,
    suicaCharlieJPY: 5000,
    exchangeRateDoris: 0.2150,
    exchangeRateCharlie: 0.2180,
    exchangeRateCard: 0.2210,
  },
  sheetUrl: APP_CONFIG.SHEET_URL,
  accessKey: '',
};

type Tab = 'dashboard' | 'expense' | 'settlement' | 'scanner' | 'wishlist' | 'itinerary' | 'booklet';
type SyncStatus = 'idle' | 'syncing' | 'saved' | 'error' | 'local-only';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('expense');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncTime, setLastSyncTime] = useState<string>('');
  const isInitialLoad = useRef(true);
  const prevAccessKeyRef = useRef<string>('');

  const [data, setData] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem('kyotoFlow_v21');
      if (!saved) return INITIAL_STATE;
      const parsed = JSON.parse(saved);
      prevAccessKeyRef.current = parsed.accessKey || '';
      return { 
        ...INITIAL_STATE, 
        ...parsed, 
        sheetUrl: APP_CONFIG.SHEET_URL,
      };
    } catch (e) {
      return INITIAL_STATE;
    }
  });

  // Local Storage Sync
  useEffect(() => {
    localStorage.setItem('kyotoFlow_v21', JSON.stringify(data));
  }, [data]);

  const performSync = useCallback(async (currentData: AppState) => {
    if (!APP_CONFIG.SHEET_URL || !currentData.accessKey) {
      setSyncStatus(currentData.accessKey ? 'error' : 'local-only');
      return;
    }

    setSyncStatus('syncing');
    try {
      const success = await sheetsService.saveToSheets(APP_CONFIG.SHEET_URL, currentData);
      if (success) {
        setSyncStatus('saved');
        setLastSyncTime(new Date().toLocaleTimeString());
        setTimeout(() => setSyncStatus(s => s === 'saved' ? 'idle' : s), 3000);
      } else {
        setSyncStatus('error');
      }
    } catch (err) {
      console.error("Sync error:", err);
      setSyncStatus('error');
    }
  }, []);

  const performFetch = useCallback(async (accessKeyToFetch: string) => {
    if (!APP_CONFIG.SHEET_URL || !accessKeyToFetch) {
      setSyncStatus('local-only');
      return;
    }

    setSyncStatus('syncing');
    try {
      const cloudData = await sheetsService.fetchFromSheets(APP_CONFIG.SHEET_URL, accessKeyToFetch);
      
      if (cloudData && typeof cloudData === 'object' && Object.keys(cloudData).length > 0) {
        setData(prev => ({
          ...prev,
          ...cloudData,
          accessKey: accessKeyToFetch, 
          sheetUrl: APP_CONFIG.SHEET_URL,
        }));
        setLastSyncTime(new Date().toLocaleTimeString());
        setSyncStatus('saved');
        setTimeout(() => setSyncStatus(s => s === 'saved' ? 'idle' : s), 3000);
      } 
      else if (cloudData && typeof cloudData === 'object' && Object.keys(cloudData).length === 0) {
        setData({
          ...INITIAL_STATE,
          accessKey: accessKeyToFetch,
          sheetUrl: APP_CONFIG.SHEET_URL,
        });
        setSyncStatus('saved');
        setTimeout(() => setSyncStatus(s => s === 'saved' ? 'idle' : s), 3000);
      }
      else {
        setSyncStatus('idle');
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setSyncStatus('error');
    }
  }, []);

  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      if (data.accessKey) performFetch(data.accessKey);
      return;
    }

    if (data.accessKey !== prevAccessKeyRef.current) {
      prevAccessKeyRef.current = data.accessKey;
      if (data.accessKey) performFetch(data.accessKey);
      else setSyncStatus('local-only');
      return;
    }

    if (data.accessKey) {
      const timer = setTimeout(() => performSync(data), 5000);
      return () => clearTimeout(timer);
    } else {
      setSyncStatus('local-only');
    }
  }, [data.accessKey, data, performFetch, performSync]);

  const addExpense = (expense: Expense) => setData(p => ({ ...p, expenses: [...p.expenses, expense] }));
  const removeExpense = (id: string) => setData(p => ({ ...p, expenses: p.expenses.filter(e => e.id !== id) }));
  const updateWallet = (wallet: Wallet) => setData(p => ({ ...p, wallet }));
  const updateWishlist = (items: WishlistItem[], locations: WishlistLocation[]) => setData(p => ({ ...p, wishlistItems: items, wishlistLocations: locations }));
  const updateAccessKey = (accessKey: string) => setData(p => ({ ...p, accessKey }));

  return (
    <div className="min-h-screen bg-[#fdfbf7] flex flex-col md:flex-row font-sans text-gray-700">
      <div className="bg-[#ccdacc] md:w-64 md:fixed md:h-full z-50 border-b md:border-r border-black/5 print:hidden">
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {activeTab !== 'expense' && (
              <button 
                onClick={() => setActiveTab('expense')} 
                className="bg-white/40 p-1.5 rounded-full hover:bg-white hover:scale-110 transition-all text-gray-700 shadow-sm"
                title="返回記帳主頁"
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <h1 className="text-xl font-bold text-gray-700 flex items-center gap-2">
              {activeTab === 'expense' && <span className="bg-white/40 p-1.5 rounded-lg text-lg">⛩️</span>}
              星星相印京阪自由行
            </h1>
          </div>
          <button className="md:hidden text-2xl" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
        
        <div className="px-6 pb-2">
           <div className={`flex items-center gap-2 text-[10px] font-bold px-3 py-1.5 rounded-full w-fit transition-all duration-500 ${
             syncStatus === 'syncing' ? 'bg-indigo-100 text-indigo-700' :
             syncStatus === 'saved' ? 'bg-emerald-100 text-emerald-700' :
             syncStatus === 'error' ? 'bg-red-100 text-red-700' :
             syncStatus === 'local-only' ? 'bg-amber-100 text-amber-700' :
             'bg-white/30 text-gray-500'
           }`}>
             {syncStatus === 'syncing' && <Loader2 size={12} className="animate-spin" />}
             {syncStatus === 'saved' && <CheckCircle2 size={12} />}
             {(syncStatus === 'error' || syncStatus === 'local-only') && <CloudOff size={12} />}
             {syncStatus === 'idle' && <Cloud size={12} />}
             
             {syncStatus === 'syncing' ? '自動備份中...' :
              syncStatus === 'saved' ? `已儲存 ${lastSyncTime}` :
              syncStatus === 'error' ? '連線失敗' :
              syncStatus === 'local-only' ? '⚠️ 僅本機暫存 (未同步)' :
              '準備就緒'}
           </div>
        </div>
        
        <nav className={`px-4 pb-4 md:block ${isMobileMenuOpen ? 'block' : 'hidden'}`}>
          <div className="space-y-2">
            <button onClick={() => { setActiveTab('itinerary'); setIsMobileMenuOpen(false); }} className={`flex items-center gap-3 px-4 py-3 rounded-xl w-full transition-all ${activeTab === 'itinerary' ? 'bg-white shadow-sm font-bold scale-105 text-[#4a5d4d]' : 'hover:bg-white/20 text-gray-600'}`}>
              <MapIcon size={18} /> 每日行程
            </button>
            <button onClick={() => { setActiveTab('expense'); setIsMobileMenuOpen(false); }} className={`flex items-center gap-3 px-4 py-3 rounded-xl w-full transition-all ${activeTab === 'expense' ? 'bg-white shadow-sm font-bold scale-105' : 'hover:bg-white/20 text-gray-600'}`}>
              <WalletIcon size={18} /> 旅行記帳
            </button>
            <button onClick={() => { setActiveTab('scanner'); setIsMobileMenuOpen(false); }} className={`flex items-center gap-3 px-4 py-3 rounded-xl w-full transition-all ${activeTab === 'scanner' ? 'bg-white shadow-sm font-bold scale-105 text-indigo-700' : 'hover:bg-white/20 text-gray-600'}`}>
              <Sparkles size={18} /> 智慧記帳
            </button>
            <button onClick={() => { setActiveTab('wishlist'); setIsMobileMenuOpen(false); }} className={`flex items-center gap-3 px-4 py-3 rounded-xl w-full transition-all ${activeTab === 'wishlist' ? 'bg-white shadow-sm font-bold scale-105 text-emerald-700' : 'hover:bg-white/20 text-gray-600'}`}>
              <Heart size={18} /> 口袋清單
            </button>
            <button onClick={() => { setActiveTab('settlement'); setIsMobileMenuOpen(false); }} className={`flex items-center gap-3 px-4 py-3 rounded-xl w-full transition-all ${activeTab === 'settlement' ? 'bg-white shadow-sm font-bold scale-105' : 'hover:bg-white/20 text-gray-600'}`}>
              <Users size={18} /> 結算明細
            </button>
            <button onClick={() => { setActiveTab('booklet'); setIsMobileMenuOpen(false); }} className={`flex items-center gap-3 px-4 py-3 rounded-xl w-full transition-all ${activeTab === 'booklet' ? 'bg-white shadow-sm font-bold scale-105 text-amber-800' : 'hover:bg-white/20 text-gray-600'}`}>
              <BookOpen size={18} /> 旅程回憶錄
            </button>
            <button onClick={() => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); }} className={`flex items-center gap-3 px-4 py-3 rounded-xl w-full transition-all ${activeTab === 'dashboard' ? 'bg-white shadow-sm font-bold scale-105' : 'hover:bg-white/20 text-gray-600'}`}>
              <Settings size={18} /> 設定
            </button>
          </div>
        </nav>
      </div>

      <main className="flex-1 md:ml-64 p-4 md:p-8 print:p-0 print:ml-0 overflow-visible">
        <div className="max-w-3xl mx-auto">
          {activeTab === 'itinerary' && <ItineraryView data={data} />}
          {activeTab === 'expense' && <ExpenseTracker data={data} onAddExpense={addExpense} onRemoveExpense={removeExpense} />}
          {activeTab === 'scanner' && <ReceiptScanner data={data} onAddExpense={addExpense} onCancel={() => setActiveTab('expense')} />}
          {activeTab === 'wishlist' && <Wishlist data={data} onUpdate={updateWishlist} />}
          {activeTab === 'settlement' && <SettlementView data={data} />}
          {activeTab === 'booklet' && <TripBooklet data={data} />}
          {activeTab === 'dashboard' && (
            <div className="animate-fade-in space-y-6">
              <Dashboard 
                data={data} 
                onSync={() => performSync(data)} 
                isSyncing={syncStatus === 'syncing'} 
                lastSyncTime={lastSyncTime} 
                onUpdateAccessKey={updateAccessKey}
              />
              <WalletSettings wallet={data.wallet} onUpdate={updateWallet} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;

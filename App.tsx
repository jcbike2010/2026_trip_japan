
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, Expense, Wallet, WishlistItem, WishlistLocation, ItineraryDay } from './types';
import Dashboard from './components/Dashboard';
import ExpenseTracker from './components/ExpenseTracker';
import WalletSettings from './components/WalletSettings';
import SettlementView from './components/SettlementView';
import ReceiptScanner from './components/ReceiptScanner';
import Wishlist from './components/Wishlist';
import ItineraryView from './components/ItineraryView'; 
import TripBooklet from './components/TripBooklet';
import { APP_CONFIG } from './config';
import { firebaseService } from './services/firebaseService';
import { FIXED_ITINERARY } from './itineraryData';
import { Heart, Wallet as WalletIcon, Sparkles, Users, Settings, Map as MapIcon, BookOpen, Cloud, CloudOff, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';

const INITIAL_STATE: AppState = {
  users: ['Doris', 'Charlie'],
  expenses: [],
  budgets: [],
  wishlistItems: [],
  wishlistLocations: [{ id: 'default', name: '一般/未分類' }],
  wallet: {
    userWallets: {
      'Doris': { cashJPY: 50000, suicaJPY: 5000, exchangeRate: 0.2150 },
      'Charlie': { cashJPY: 50000, suicaJPY: 5000, exchangeRate: 0.2180 }
    },
    exchangeRateCard: 0.2210,
  },
  itineraryDays: FIXED_ITINERARY,
  accessKey: '',
};

const migrateState = (state: any): AppState => {
  const users = state.users || ['Doris', 'Charlie'];
  const itineraryDays = state.itineraryDays && state.itineraryDays.length > 0 ? state.itineraryDays : FIXED_ITINERARY;
  
  let wallet = state.wallet || {};
  if (!wallet.userWallets) {
    const userWallets: Record<string, any> = {};
    
    const dorisCash = wallet.cashDorisJPY !== undefined ? wallet.cashDorisJPY : 50000;
    const dorisSuica = wallet.suicaDorisJPY !== undefined ? wallet.suicaDorisJPY : 5000;
    const dorisRate = wallet.exchangeRateDoris !== undefined ? wallet.exchangeRateDoris : 0.2150;

    const charlieCash = wallet.cashCharlieJPY !== undefined ? wallet.cashCharlieJPY : 50000;
    const charlieSuica = wallet.suicaCharlieJPY !== undefined ? wallet.suicaCharlieJPY : 5000;
    const charlieRate = wallet.exchangeRateCharlie !== undefined ? wallet.exchangeRateCharlie : 0.2180;

    userWallets['Doris'] = { cashJPY: dorisCash, suicaJPY: dorisSuica, exchangeRate: dorisRate };
    userWallets['Charlie'] = { cashJPY: charlieCash, suicaJPY: charlieSuica, exchangeRate: charlieRate };
    
    users.forEach((u: string) => {
      if (!userWallets[u]) {
        userWallets[u] = { cashJPY: 50000, suicaJPY: 5000, exchangeRate: 0.2150 };
      }
    });

    wallet = {
      userWallets,
      exchangeRateCard: wallet.exchangeRateCard !== undefined ? wallet.exchangeRateCard : 0.2210
    };
  } else {
    const userWallets = { ...wallet.userWallets };
    users.forEach((u: string) => {
      if (!userWallets[u]) {
        userWallets[u] = { cashJPY: 50000, suicaJPY: 5000, exchangeRate: 0.2150 };
      }
    });
    wallet = {
      ...wallet,
      userWallets
    };
  }

  return {
    ...INITIAL_STATE,
    ...state,
    users,
    wallet,
    itineraryDays,
  };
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
      return migrateState(parsed);
    } catch (e) {
      return INITIAL_STATE;
    }
  });

  // Local Storage Sync
  useEffect(() => {
    localStorage.setItem('kyotoFlow_v21', JSON.stringify(data));
  }, [data]);

  const isRemoteUpdateRef = useRef(false);

  // Firestore Real-time Subscription
  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    if (data.accessKey && firebaseService.isConfigured()) {
      setSyncStatus('syncing');
      unsubscribe = firebaseService.subscribeTripData(
        data.accessKey,
        (cloudData) => {
          if (cloudData && typeof cloudData === 'object' && Object.keys(cloudData).length > 0) {
            isRemoteUpdateRef.current = true;
            setData(prev => migrateState({
              ...prev,
              ...cloudData,
              accessKey: data.accessKey
            }));
            setLastSyncTime(new Date().toLocaleTimeString());
            setSyncStatus('saved');
            setTimeout(() => setSyncStatus(s => s === 'saved' ? 'idle' : s), 3000);
          } else if (cloudData && typeof cloudData === 'object' && Object.keys(cloudData).length === 0) {
            setSyncStatus('local-only');
          }
        },
        (err) => {
          console.error("Firebase subscription error:", err);
          setSyncStatus('error');
        }
      );
    } else {
      setSyncStatus('local-only');
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [data.accessKey]);

  // Debounced Save to Firestore on local updates
  useEffect(() => {
    if (!data.accessKey || !firebaseService.isConfigured()) return;

    if (isRemoteUpdateRef.current) {
      isRemoteUpdateRef.current = false;
      return;
    }

    setSyncStatus('syncing');
    const timer = setTimeout(async () => {
      const success = await firebaseService.saveTripData(data.accessKey!, data);
      if (success) {
        setSyncStatus('saved');
        setLastSyncTime(new Date().toLocaleTimeString());
        setTimeout(() => setSyncStatus(s => s === 'saved' ? 'idle' : s), 3000);
      } else {
        setSyncStatus('error');
      }
    }, 2000); // 2 second debounce

    return () => clearTimeout(timer);
  }, [data]);

  const performSync = useCallback(async () => {
    if (!data.accessKey || !firebaseService.isConfigured()) {
      setSyncStatus(data.accessKey ? 'error' : 'local-only');
      return;
    }
    setSyncStatus('syncing');
    const success = await firebaseService.saveTripData(data.accessKey, data);
    if (success) {
      setSyncStatus('saved');
      setLastSyncTime(new Date().toLocaleTimeString());
      setTimeout(() => setSyncStatus(s => s === 'saved' ? 'idle' : s), 3000);
    } else {
      setSyncStatus('error');
    }
  }, [data]);

  const addExpense = (expense: Expense) => setData(p => ({ ...p, expenses: [...p.expenses, expense] }));
  const removeExpense = (id: string) => setData(p => ({ ...p, expenses: p.expenses.filter(e => e.id !== id) }));
  const updateWallet = (wallet: Wallet) => setData(p => ({ ...p, wallet }));
  const updateUsers = (newUsers: string[]) => {
    setData(p => {
      const userWallets = { ...p.wallet.userWallets };
      newUsers.forEach(u => {
        if (!userWallets[u]) {
          userWallets[u] = { cashJPY: 50000, suicaJPY: 5000, exchangeRate: 0.215 };
        }
      });
      Object.keys(userWallets).forEach(u => {
        if (!newUsers.includes(u)) {
          delete userWallets[u];
        }
      });
      return {
        ...p,
        users: newUsers,
        wallet: {
          ...p.wallet,
          userWallets
        }
      };
    });
  };
  const updateWishlist = (items: WishlistItem[], locations: WishlistLocation[]) => setData(p => ({ ...p, wishlistItems: items, wishlistLocations: locations }));
  const updateItinerary = (itineraryDays: ItineraryDay[]) => setData(p => ({ ...p, itineraryDays }));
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
              {activeTab === 'expense' && <span className="bg-white/40 p-1.5 rounded-lg text-lg">🗻</span>}
              2026 富士山記帳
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
          {activeTab === 'itinerary' && <ItineraryView data={data} onUpdateItinerary={updateItinerary} />}
          {activeTab === 'expense' && <ExpenseTracker data={data} onAddExpense={addExpense} onRemoveExpense={removeExpense} />}
          {activeTab === 'scanner' && <ReceiptScanner data={data} onAddExpense={addExpense} onCancel={() => setActiveTab('expense')} />}
          {activeTab === 'wishlist' && <Wishlist data={data} onUpdate={updateWishlist} />}
          {activeTab === 'settlement' && <SettlementView data={data} />}
          {activeTab === 'booklet' && <TripBooklet data={data} />}
          {activeTab === 'dashboard' && (
            <div className="animate-fade-in space-y-6">
              <Dashboard 
                data={data} 
                onSync={performSync} 
                isSyncing={syncStatus === 'syncing'} 
                lastSyncTime={lastSyncTime} 
                onUpdateAccessKey={updateAccessKey}
              />
              <WalletSettings 
                users={data.users} 
                wallet={data.wallet} 
                onUpdateUsers={updateUsers} 
                onUpdateWallet={updateWallet} 
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;

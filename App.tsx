
import React, { useState, useEffect, useCallback } from 'react';
import { AppState, Expense, Wallet, Budget, WishlistItem, WishlistLocation, ItineraryDay } from './types';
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
import { Heart, Wallet as WalletIcon, Sparkles, Users, Settings, Map as MapIcon, BookOpen } from 'lucide-react';

const INITIAL_ITINERARY: ItineraryDay[] = [
  {
    id: 'd1',
    date: '01/17',
    dayLabel: 'DAY1',
    activities: [
      {
        id: 'a1',
        title: '出發',
        type: 'transport',
        time: '05:00',
        subItems: [
          { time: '05:00-06:00', text: '起床、出門、搭乘捷運' },
          { time: '06:00-06:30', text: '捷運環狀線 (大坪林 - 新北產業園區)' },
          { time: '06:40-07:06', text: '機場捷運直達車 (A3 - A12)' }
        ]
      },
      {
        id: 'a2',
        title: '桃園機場報到',
        type: 'activity',
        time: '07:20',
        subItems: [
          { time: '07:20-09:20', text: '星宇航空報到、托運、出關、免稅店逛逛' }
        ]
      },
      {
        id: 'a3',
        title: '搭機前往大阪',
        type: 'flight',
        time: '09:20',
        subItems: [
          { time: '09:20-12:50', text: '星宇航空 AIRBUS A350-900 (預計航程 3.5h)' }
        ]
      },
      {
        id: 'a3-5',
        title: '抵達關西機場 (KIX)',
        type: 'activity',
        time: '12:50',
        subItems: [
          { time: '12:50-13:30', text: '落地、辦理入境手續、VJW 掃描' },
          { time: '13:30-14:00', text: '領取行李、通過海關、前往鐵道月台' }
        ]
      },
      {
        id: 'a4',
        title: '關西機場特快 HARUKA',
        type: 'transport',
        time: '14:14',
        transportNote: '約 80 min 車程，直達京都站。',
        subItems: [
          { time: '14:14-15:34', text: '預計搭乘班次' },
          { time: '14:44-16:04', text: '備選班次 (TBD)' }
        ]
      },
      {
        id: 'a5',
        title: '入住 OMO3 京都東寺',
        type: 'hotel',
        time: '16:00',
        mapUrl: 'https://maps.app.goo.gl/gYds524g6BeVPT1HA',
        subItems: [
          { time: '16:00-16:30', text: '從京都站八條口步行約 13 分鐘' },
          { time: '16:30-17:00', text: '辦理入住、放置行李' }
        ]
      },
      {
        id: 'a6',
        title: '晚餐：山內農場',
        type: 'food',
        time: '17:30',
        mapUrl: 'https://maps.app.goo.gl/DZqgkV95h9E6BhX29',
        subItems: [
          { time: '17:30', text: '已透過 Google 訂位 (九州料理)' }
        ]
      },
      {
        id: 'a7',
        title: '京都車站逛街',
        type: 'shopping',
        time: '19:00',
        subItems: [
          { text: 'Yodobashi 友都八喜 (電器/相機)' },
          { text: 'AEON MALL 永旺夢樂城 (服飾/雜貨)' }
        ],
        wishlist: ['行李箱', '無印良品', 'GU / UNIQLO']
      },
      {
        id: 'a8',
        title: '返回飯店休息',
        type: 'hotel',
        time: '21:00',
        subItems: [
          { text: 'OMO3 京都東寺' }
        ]
      }
    ]
  },
  {
    id: 'd2',
    date: '01/18',
    dayLabel: 'DAY2',
    activities: [
      { id: 'b1', title: '行李服務 (方案 A)', type: 'transport', time: '09:00', version: 'A', subItems: [{ text: '預約 Crosta 行李托運至下一間飯店' }] },
      { id: 'b2', title: '前往景點 (方案 B)', type: 'transport', time: '09:00', version: 'B', subItems: [{ text: '先跑下間飯店寄行李再前往景點' }] },
      { id: 'b3', title: '清水寺參拜', type: 'activity', time: '10:00', version: 'COMMON', mapUrl: 'https://maps.app.goo.gl/Y67SjS4hX8oP6S1e8', subItems: [{ text: '清水舞台、音羽之瀧' }] },
      { id: 'b4', title: '二年坂、三年坂', type: 'activity', time: '12:00', version: 'COMMON', subItems: [{ text: '散步、逛老街' }], wishlist: ['橡子共和國', '星巴克京都二寧坂店'] },
      { id: 'b5', title: '午餐：鍵善良房', type: 'food', time: '13:30', version: 'COMMON', subItems: [{ text: '傳統日式甜點、葛粉條' }] },
      { id: 'b6', title: '祇園、花見小路', type: 'activity', time: '15:30', version: 'COMMON', subItems: [{ text: '看有無藝妓出沒' }] }
    ]
  }
];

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
  itineraryDays: INITIAL_ITINERARY,
  sheetUrl: APP_CONFIG.SHEET_URL,
  accessKey: '',
};

type Tab = 'dashboard' | 'expense' | 'settlement' | 'scanner' | 'wishlist' | 'itinerary' | 'booklet';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('itinerary');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');

  const [data, setData] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem('kyotoFlow_v21');
      if (!saved) return INITIAL_STATE;
      const parsed = JSON.parse(saved);
      return { 
        ...INITIAL_STATE, 
        ...parsed, 
        sheetUrl: APP_CONFIG.SHEET_URL,
        itineraryDays: parsed.itineraryDays || INITIAL_STATE.itineraryDays
      };
    } catch (e) {
      return INITIAL_STATE;
    }
  });

  useEffect(() => {
    localStorage.setItem('kyotoFlow_v21', JSON.stringify(data));
  }, [data]);

  const fetchCloudData = useCallback(async () => {
    if (!APP_CONFIG.SHEET_URL || APP_CONFIG.SHEET_URL === "") return;
    setIsSyncing(true);
    try {
      const cloudData = await sheetsService.fetchFromSheets(APP_CONFIG.SHEET_URL, data.accessKey);
      if (cloudData && typeof cloudData === 'object' && Object.keys(cloudData).length > 0) {
        setData(prev => ({
          ...prev,
          ...cloudData,
          accessKey: prev.accessKey, 
          sheetUrl: APP_CONFIG.SHEET_URL,
        }));
        setLastSyncTime(new Date().toLocaleTimeString());
      }
    } catch (err) {
      console.error("Cloud fetch failed:", err);
    } finally {
      setIsSyncing(false);
    }
  }, [data.accessKey]);

  const syncToCloud = async () => {
    if (!APP_CONFIG.SHEET_URL || APP_CONFIG.SHEET_URL === "") return;
    setIsSyncing(true);
    try {
      const success = await sheetsService.saveToSheets(APP_CONFIG.SHEET_URL, data);
      if (success) {
        setLastSyncTime(new Date().toLocaleTimeString());
      }
    } catch (err) {
      console.error("Cloud sync failed:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchCloudData();
  }, [fetchCloudData]); 

  const addExpense = (expense: Expense) => setData(p => ({ ...p, expenses: [...p.expenses, expense] }));
  const removeExpense = (id: string) => setData(p => ({ ...p, expenses: p.expenses.filter(e => e.id !== id) }));
  const updateWallet = (wallet: Wallet) => setData(p => ({ ...p, wallet }));
  const updateWishlist = (items: WishlistItem[], locations: WishlistLocation[]) => setData(p => ({ ...p, wishlistItems: items, wishlistLocations: locations }));
  const updateAccessKey = (accessKey: string) => setData(p => ({ ...p, accessKey }));

  const addItineraryDay = () => {
    const lastDay = data.itineraryDays?.[data.itineraryDays.length - 1];
    if (!lastDay) return;
    const [m, d] = lastDay.date.split('/').map(Number);
    const dateObj = new Date(2026, m - 1, d);
    dateObj.setDate(dateObj.getDate() + 1);
    const nextDate = `${String(dateObj.getMonth() + 1).padStart(2, '0')}/${String(dateObj.getDate()).padStart(2, '0')}`;
    const nextDayNum = (data.itineraryDays?.length || 0) + 1;

    const newDay: ItineraryDay = {
      id: `d${nextDayNum}`,
      date: nextDate,
      dayLabel: `DAY${nextDayNum}`,
      activities: []
    };
    
    setData(prev => ({
      ...prev,
      itineraryDays: [...(prev.itineraryDays || []), newDay]
    }));
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7] flex flex-col md:flex-row font-sans text-gray-700">
      <div className="bg-[#ccdacc] md:w-64 md:fixed md:h-full z-50 border-b md:border-r border-black/5 print:hidden">
        <div className="p-6 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-700 flex items-center gap-2">
            <span className="bg-white/40 p-1.5 rounded-lg text-lg">⛩️</span> 星星相印京阪自由行
          </h1>
          <button className="md:hidden text-2xl" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? '✕' : '☰'}
          </button>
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
          {activeTab === 'itinerary' && <ItineraryView data={data} onAddDay={addItineraryDay} />}
          {activeTab === 'expense' && <ExpenseTracker data={data} onAddExpense={addExpense} onRemoveExpense={removeExpense} />}
          {activeTab === 'scanner' && <ReceiptScanner data={data} onAddExpense={addExpense} onCancel={() => setActiveTab('expense')} />}
          {activeTab === 'wishlist' && <Wishlist data={data} onUpdate={updateWishlist} />}
          {activeTab === 'settlement' && <SettlementView data={data} />}
          {activeTab === 'booklet' && <TripBooklet data={data} />}
          {activeTab === 'dashboard' && (
            <div className="animate-fade-in space-y-6">
              <Dashboard 
                data={data} 
                onSync={syncToCloud} 
                isSyncing={isSyncing} 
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

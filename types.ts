
export type Currency = 'JPY' | 'TWD';
export type User = string;
export type SplitType = 'SHARED' | string; // e.g. 'SHARED' or 'INDIVIDUAL_Doris' etc.
export type PaymentMethod = 'CASH' | 'CARD' | 'SUICA';

export interface LocationData {
  latitude?: number;
  longitude?: number;
  address?: string;
  storeName?: string;
  mapUrl?: string;
}

export interface LineItem {
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Expense {
  id: string;
  date: string;
  description: string;
  amountJPY: number;
  amountTWD: number;
  inputCurrency: Currency;
  paidBy: User;
  splitType: SplitType;
  paymentMethod: PaymentMethod;
  isPreTrip: boolean;
  location?: LocationData;
  imageUrl?: string;
  items?: LineItem[];
  taxAmount?: number;
  discountAmount?: number;
  isTaxIncluded?: boolean;
}

export interface Budget {
  id: string;
  item: string;
  amountJPY: number;
  amountTWD: number;
  inputCurrency: Currency;
  splitType: SplitType;
}

export interface WishlistItem {
  id: string;
  name: string;
  price?: number;
  isCompleted: boolean;
  locationId: string;
}

export interface WishlistLocation {
  id: string;
  name: string;
}

export interface UserWallet {
  cashJPY: number;
  suicaJPY: number;
  exchangeRate: number;
}

export interface Wallet {
  userWallets: Record<string, UserWallet>;
  exchangeRateCard: number;
}

export interface ItinerarySubItem {
  time?: string;
  text: string;
}

export interface ItineraryActivity {
  id: string;
  title: string;
  type: 'transport' | 'hotel' | 'food' | 'shopping' | 'activity' | 'flight';
  time?: string;
  subItems?: ItinerarySubItem[];
  transportNote?: string;
  mapUrl?: string;
  wishlist?: string[];
  version?: 'A' | 'B' | 'COMMON';
}

export interface ItineraryDay {
  id: string;
  date: string;
  dayLabel: string;
  activities: ItineraryActivity[];
}

export interface AppState {
  users: string[]; // 新增：團員名單
  expenses: Expense[];
  budgets: Budget[];
  wishlistItems: WishlistItem[];
  wishlistLocations: WishlistLocation[];
  wallet: Wallet;
  sheetUrl?: string; 
  spreadsheetUrl?: string;
  itineraryDays?: ItineraryDay[];
  accessKey?: string; // 新增：用於存取權限校驗的暗號
}

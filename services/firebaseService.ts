import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';
import { AppState } from '../types';

const firebaseConfig = {
  apiKey: (import.meta as any).env.VITE_FIREBASE_API_KEY || "",
  authDomain: (import.meta as any).env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: (import.meta as any).env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: (import.meta as any).env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: (import.meta as any).env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: (import.meta as any).env.VITE_FIREBASE_APP_ID || ""
};

let db: any = null;
try {
  if (firebaseConfig.projectId) {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  }
} catch (error) {
  console.error("Failed to initialize Firebase:", error);
}

export const firebaseService = {
  isConfigured(): boolean {
    return !!db;
  },

  async saveTripData(accessKey: string, data: AppState): Promise<boolean> {
    if (!db || !accessKey) return false;
    try {
      const docRef = doc(db, 'trips', accessKey);
      
      // Clean and sanitize the data to avoid undefined Firestore values
      const cleanedData = {
        users: data.users || [],
        expenses: data.expenses || [],
        budgets: data.budgets || [],
        wishlistItems: data.wishlistItems || [],
        wishlistLocations: data.wishlistLocations || [],
        wallet: data.wallet || {},
        itineraryDays: data.itineraryDays || [],
        updatedAt: new Date().toISOString()
      };
      
      await setDoc(docRef, cleanedData);
      return true;
    } catch (error) {
      console.error("Failed to save to Firebase Firestore:", error);
      return false;
    }
  },

  subscribeTripData(
    accessKey: string, 
    onUpdate: (data: Partial<AppState>) => void, 
    onError?: (err: any) => void
  ): (() => void) | null {
    if (!db || !accessKey) return null;
    try {
      const docRef = doc(db, 'trips', accessKey);
      return onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          onUpdate(data as Partial<AppState>);
        } else {
          // Document does not exist yet (new Access Key)
          onUpdate({});
        }
      }, (error) => {
        console.error("Error subscribing to Firebase Firestore:", error);
        if (onError) onError(error);
      });
    } catch (error) {
      console.error("Failed to subscribe to Firebase Firestore:", error);
      return null;
    }
  }
};

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Currency = 'CNY' | 'AED' | 'SAR' | 'USD';

interface AppState {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currency: 'AED',
      setCurrency: (currency) => set({ currency }),
    }),
    {
      name: 'bazaarflow-app-storage',
    }
  )
);

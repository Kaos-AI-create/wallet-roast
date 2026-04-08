import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface RoastEntry {
  address: string;
  text: string;
  timestamp: number;
}

interface RoastState {
  walletAddress: string | null;
  setWalletAddress: (address: string) => void;
  recentRoasts: RoastEntry[];
  addRoastToHistory: (entry: RoastEntry) => void;
  lastRoastTime: number;
  setLastRoastTime: (time: number) => void;
}

export const useRoastStore = create<RoastState>()(
  persist(
    (set) => ({
      walletAddress: null,
      setWalletAddress: (address) => set({ walletAddress: address }),
      recentRoasts: [],
      addRoastToHistory: (entry) =>
        set((state) => ({
          recentRoasts: [entry, ...state.recentRoasts].slice(0, 3),
        })),
      lastRoastTime: 0,
      setLastRoastTime: (time) => set({ lastRoastTime: time }),
    }),
    {
      name: 'kaos-roast-storage',
    }
  )
);
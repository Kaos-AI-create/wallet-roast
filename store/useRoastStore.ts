import { create } from 'zustand';

interface RoastState {
  lastRoastTime: number | null;
  roastHistory: string[];
  isCooldownActive: boolean;
  setLastRoastTime: (time: number) => void;
  addRoastToHistory: (roast: string) => void;
  setCooldownActive: (active: boolean) => void;
}

export const useRoastStore = create<RoastState>((set) => ({
  lastRoastTime: null,
  roastHistory: [],
  isCooldownActive: false,
  setLastRoastTime: (time) => set({ lastRoastTime: time }),
  addRoastToHistory: (roast) => set((state) => ({ 
    roastHistory: [roast, ...state.roastHistory] 
  })),
  setCooldownActive: (active) => set({ isCooldownActive: active }),
}));
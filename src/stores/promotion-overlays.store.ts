import { create } from "zustand";

export const usePromotionOverlays = create<{ sheets: number; change: (delta: number) => void }>((set) => ({
  sheets: 0,
  change: (delta) => set((state) => ({ sheets: Math.max(0, state.sheets + delta) })),
}));

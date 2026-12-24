import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { mmkvStorage } from "@/utils/mmkv";

type FollowedShopsState = { byBuyer: Record<string, string[]>; toggle: (buyerId: string, shopId: string) => void };

export const useFollowedShopsStore = create<FollowedShopsState>()(persist((set) => ({
  byBuyer: {},
  toggle: (buyerId, shopId) => set((state) => {
    const current = state.byBuyer[buyerId] ?? [];
    return { byBuyer: { ...state.byBuyer, [buyerId]: current.includes(shopId)
      ? current.filter((id) => id !== shopId) : [...current, shopId] } };
  }),
}), { name: "adigo-followed-shops", storage: createJSONStorage(() => mmkvStorage), partialize: (state) => ({ byBuyer: state.byBuyer }) }));

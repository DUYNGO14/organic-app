import { mmkvStorage } from "@/utils/mmkv";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { findVoucherRule } from "@/constants/buyer-vouchers";
import { claimVoucherReason } from "@/utils/voucher-eligibility";
import { emptyWallet, sampleBuyerPurchases, voucherBuyer, type BuyerWallet } from "./voucher-buyers";

type VoucherState = BuyerWallet & {
  buyerId: string;
  wallets: Record<string, BuyerWallet>;
  switchBuyer: (buyerId: string) => void;
  collect: (id: string) => boolean;
  collectResult: (id: string) => string | null;
  redeem: (ids: string[], shopIds: string[]) => void;
};

export const useVoucherStore = create<VoucherState>()(
  persist(
    (set, get) => ({
      ...emptyWallet(), buyerId: "guest", wallets: {},
      switchBuyer: (buyerId) => {
        const state = get();
        if (state.buyerId === buyerId) return;
        const wallets = { ...state.wallets, [state.buyerId]: snapshot(state) };
        const wallet = wallets[buyerId] ?? { ...emptyWallet(), purchasedShopIds: sampleBuyerPurchases[buyerId] ?? [] };
        set({ buyerId, wallets, ...wallet });
      },
      collectResult: (id) => {
        const state = get(), rule = findVoucherRule(id);
        if (!rule) return "Voucher không hỗ trợ nhận trong bản mẫu này.";
        const reason = claimVoucherReason(rule, voucherBuyer(state.buyerId, state));
        if (reason) return reason;
        const claimed = Object.values(state.wallets).filter((wallet) => wallet.collectedIds.includes(id)).length;
        if (claimed >= rule.remaining) return "Voucher đã hết lượt nhận.";
        set({ collectedIds: [...state.collectedIds, id] });
        return null;
      },
      collect: (id) => get().collectResult(id) === null,
      redeem: (ids, shopIds) => set((state) => ({
        usedIds: [...new Set([...state.usedIds, ...ids])],
        purchasedShopIds: [...new Set([...state.purchasedShopIds, ...shopIds])],
      })),
    }),
    {
      name: "adigo-demo-vouchers",
      version: 2,
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({ wallets: { ...state.wallets, [state.buyerId]: snapshot(state) } }),
      migrate: (persisted) => ({ wallets: { guest: { ...emptyWallet(),
        collectedIds: (persisted as Partial<BuyerWallet>)?.collectedIds ?? [] } } }),
      merge: (persisted, current) => {
        const wallets = (persisted as { wallets?: Record<string, BuyerWallet> })?.wallets ?? {};
        return { ...current, wallets, ...(wallets[current.buyerId] ?? emptyWallet()) };
      },
    },
  ),
);

function snapshot(state: BuyerWallet): BuyerWallet {
  return { collectedIds: state.collectedIds, usedIds: state.usedIds, purchasedShopIds: state.purchasedShopIds };
}

export function getVoucherBuyer() {
  const state = useVoucherStore.getState();
  return voucherBuyer(state.buyerId, state);
}

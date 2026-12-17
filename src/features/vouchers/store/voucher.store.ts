import { mmkvStorage } from "@/utils/mmkv";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { demoVouchers, getVoucherStatus } from "../api/fixtures/voucher.data";

type VoucherState = {
  collectedIds: string[];
  collect: (id: string) => boolean;
};

export const useVoucherStore = create<VoucherState>()(
  persist(
    (set, get) => ({
      collectedIds: ["cold-freeship", "ship-10k", "organic-welcome", "harvest-past"],
      collect: (id) => {
        const voucher = demoVouchers.find((item) => item.id === id);
        if (!voucher || getVoucherStatus(voucher) !== "active" || get().collectedIds.includes(id)) return false;
        set(({ collectedIds }) => ({ collectedIds: [...collectedIds, id] }));
        return true;
      },
    }),
    {
      name: "adigo-demo-vouchers",
      storage: createJSONStorage(() => mmkvStorage),
      partialize: ({ collectedIds }) => ({ collectedIds }),
    },
  ),
);

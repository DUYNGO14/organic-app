import { useEffect } from "react";
import { useAuthStore } from "@/features/auth";
import { useCartStore } from "@/features/cart";
import { useVoucherStore } from "../store/voucher.store";

export function PromotionSession() {
  useEffect(() => {
    const sync = () => useVoucherStore.getState().switchBuyer(String(useAuthStore.getState().session?.userId ?? "guest"));
    sync();
    return useAuthStore.subscribe((state, previous) => {
      if (state.session?.userId === previous.session?.userId) return;
      sync();
      useCartStore.getState().setAppliedVouchers({ product: null, shipping: null, shops: {} });
    });
  }, []);
  return null;
}

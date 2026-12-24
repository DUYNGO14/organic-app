import { useAuthStore } from "@/features/auth";
import { useEffect } from "react";
import { useDemoOrderStore } from "../store/demo-orders.store";

export function MarketplaceSessionReset() {
  useEffect(() => useAuthStore.subscribe((state, previous) => {
    if (state.session?.userId !== previous.session?.userId) useDemoOrderStore.getState().reset();
  }), []);
  return null;
}

import { useAuthStore } from "@/features/auth/store/auth.store";
import { clearPendingMemberAction } from "@/features/auth/store/member-access";
import { useCartStore } from "@/features/cart/public";
import type { QueryClient } from "@tanstack/react-query";

export function resetSession(client: QueryClient) {
  clearPendingMemberAction();
  useCartStore.getState().reset();
  client.clear();
  useAuthStore.getState().setSession(null);
}

import { useCartStore } from "@/features/cart";
import type { QueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../auth.store";
import { clearPendingMemberAction } from "../store/member-access";

export function resetSession(client: QueryClient) {
  clearPendingMemberAction();
  useCartStore.getState().reset();
  client.clear();
  useAuthStore.getState().setSession(null);
}

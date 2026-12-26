import { requestSignIn, useAuthStore } from "@/features/auth/public";
import { useFollowedShopsStore } from "@/features/marketplace/store/followed-shops.store";

export function useShopFollow(shopId: string) {
  const buyerId = useAuthStore((state) => state.session ? String(state.session.userId) : "guest");
  const following = useFollowedShopsStore((state) => (state.byBuyer[buyerId] ?? []).includes(shopId));
  const toggle = () => requestSignIn(() => {
    const session = useAuthStore.getState().session;
    if (session) useFollowedShopsStore.getState().toggle(String(session.userId), shopId);
  });
  return { following, toggle };
}

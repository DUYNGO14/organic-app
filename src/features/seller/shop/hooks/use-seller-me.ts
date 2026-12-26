import { useAuthStore } from "@/features/auth/public";
import { useQuery } from "@tanstack/react-query";
import { sellerMeApi } from "@/features/seller/shop/api/seller-me.api";
import { sellerMeKeys } from "@/features/seller/shop/hooks/seller-me.keys";

export function useSellerMe() {
  const userId = useAuthStore((state) => state.session?.userId);
  return useQuery({
    queryKey: sellerMeKeys.detail(userId ?? ""),
    queryFn: ({ signal }) => sellerMeApi.get(signal),
    enabled: Boolean(userId),
  });
}

import { useAuthStore } from "@/features/auth/public";
import { useQuery } from "@tanstack/react-query";
import { sellerApplicationApi } from "@/features/seller/application/api/seller-application.api";
import { sellerApplicationKeys } from "@/features/seller/shared/query-keys/seller-application.keys";

export function useSellerApplicationHistory(page = 1, limit = 20) {
  const userId = useAuthStore((state) => state.session?.userId);
  return useQuery({
    queryKey: sellerApplicationKeys.history(userId ?? "", page, limit),
    queryFn: ({ signal }) => sellerApplicationApi.getHistory({ page, limit }, signal),
    enabled: Boolean(userId),
  });
}

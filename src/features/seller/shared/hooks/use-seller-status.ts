import { useAuthStore } from "@/features/auth/public";
import { useQuery } from "@tanstack/react-query";
import { sellerStatusApi } from "@/features/seller/shared/api/seller-status.api";
import { sellerStatusKeys } from "@/features/seller/shared/query-keys/seller-status.keys";

export function useSellerStatus() {
  const userId = useAuthStore((state) => state.session?.userId);
  return useQuery({
    queryKey: sellerStatusKeys.detail(userId ?? ""),
    queryFn: ({ signal }) => sellerStatusApi.get(signal),
    enabled: Boolean(userId),
  });
}

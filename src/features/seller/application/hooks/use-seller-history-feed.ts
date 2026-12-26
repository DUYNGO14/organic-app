import { useInfiniteQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/public";
import { sellerApplicationApi } from "@/features/seller/application/api/seller-application.api";
import { sellerApplicationKeys } from "@/features/seller/shared/query-keys/seller-application.keys";

export function useSellerHistoryFeed() {
  const userId = useAuthStore(s => s.session?.userId);
  return useInfiniteQuery({
    queryKey: sellerApplicationKeys.infiniteHistory(userId ?? ""),
    queryFn: ({ pageParam, signal }) => sellerApplicationApi.getHistory({ page: pageParam, limit: 20 }, signal),
    initialPageParam: 1,
    getNextPageParam: last => last.items.length && last.page * last.limit < last.total ? last.page + 1 : undefined,
    enabled: Boolean(userId),
  });
}

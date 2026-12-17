import { useAuthStore } from "@/features/auth";
import { useQuery } from "@tanstack/react-query";
import { sellerApplicationApi } from "../api/seller-application.api";
import { sellerApplicationKeys } from "./seller-application.keys";

export function useSellerApplicationHistory(page = 1, limit = 20) {
  const userId = useAuthStore((state) => state.session?.userId);
  return useQuery({
    queryKey: sellerApplicationKeys.history(userId ?? "", page, limit),
    queryFn: ({ signal }) => sellerApplicationApi.getHistory({ page, limit }, signal),
    enabled: Boolean(userId),
  });
}

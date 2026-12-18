import { useAuthStore } from "@/features/auth/index";
import { useQuery } from "@tanstack/react-query";
import { sellerStatusApi } from "../api/seller-status.api";
import { sellerStatusKeys } from "./seller-status.keys";

export function useSellerStatus() {
  const userId = useAuthStore((state) => state.session?.userId);
  return useQuery({
    queryKey: sellerStatusKeys.detail(userId ?? ""),
    queryFn: ({ signal }) => sellerStatusApi.get(signal),
    enabled: Boolean(userId),
  });
}

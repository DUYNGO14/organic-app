import { useAuthStore } from "@/features/auth/index";
import { useQuery } from "@tanstack/react-query";
import { sellerMeApi } from "../api/seller-me.api";
import { sellerMeKeys } from "./seller-me.keys";

export function useSellerMe() {
  const userId = useAuthStore((state) => state.session?.userId);
  return useQuery({
    queryKey: sellerMeKeys.detail(userId ?? ""),
    queryFn: ({ signal }) => sellerMeApi.get(signal),
    enabled: Boolean(userId),
  });
}

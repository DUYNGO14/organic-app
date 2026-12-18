import { useAuthStore } from "@/features/auth/index";
import { useQuery } from "@tanstack/react-query";
import { sellerApplicationApi } from "../api/seller-application.api";
import { sellerApplicationKeys } from "./seller-application.keys";

export function useSellerApplication(applicationId: string | null | undefined) {
  const userId = useAuthStore((state) => state.session?.userId);
  return useQuery({
    queryKey: sellerApplicationKeys.detail(userId ?? "", applicationId ?? ""),
    queryFn: ({ signal }) => sellerApplicationApi.get(applicationId!, signal),
    enabled: Boolean(userId && applicationId),
  });
}

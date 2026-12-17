import { useAuthStore } from "@/features/auth";
import { useQuery } from "@tanstack/react-query";
import { sellerApplicationApi } from "../api/seller-application.api";
import { sellerApplicationKeys } from "./seller-application.keys";

export function useSellerApplicationValidation(applicationId: string | null | undefined, enabled = true) {
  const userId = useAuthStore((state) => state.session?.userId);
  return useQuery({
    queryKey: sellerApplicationKeys.validation(userId ?? "", applicationId ?? ""),
    queryFn: ({ signal }) => sellerApplicationApi.getValidation(applicationId!, signal),
    enabled: enabled && Boolean(userId && applicationId),
  });
}

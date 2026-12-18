import { useAuthStore } from "@/features/auth/index";
import { useQuery } from "@tanstack/react-query";
import { sellerApplicationApi } from "../api/seller-application.api";
import { sellerApplicationKeys } from "./seller-application.keys";

export function useSellerApplicationValidation(applicationId: string | null | undefined, enabled = true, revision?: number) {
  const userId = useAuthStore((state) => state.session?.userId);
  return useQuery({
    queryKey: sellerApplicationKeys.validation(userId ?? "", applicationId ?? "", revision),
    queryFn: ({ signal }) => sellerApplicationApi.getValidation(applicationId!, signal),
    enabled: enabled && Boolean(userId && applicationId),
  });
}

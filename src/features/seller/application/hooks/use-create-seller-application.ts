import { useMutation } from "@tanstack/react-query";
import { sellerApplicationApi } from "@/features/seller/application/api/seller-application.api";
import { sellerApplicationKeys } from "@/features/seller/shared/query-keys/seller-application.keys";
import { useSyncSellerApplication } from "@/features/seller/application/hooks/use-sync-seller-application";

export function useCreateSellerApplication() {
  const sync = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.create(),
    meta: { silent: true },
    mutationFn: sellerApplicationApi.create,
    onSuccess: sync,
  });
}

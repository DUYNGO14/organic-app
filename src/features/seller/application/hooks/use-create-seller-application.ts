import { useMutation } from "@tanstack/react-query";
import { sellerApplicationApi } from "../api/seller-application.api";
import { sellerApplicationKeys } from "./seller-application.keys";
import { useSyncSellerApplication } from "./use-sync-seller-application";

export function useCreateSellerApplication() {
  const sync = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.create(),
    meta: { silent: true },
    mutationFn: sellerApplicationApi.create,
    onSuccess: sync,
  });
}

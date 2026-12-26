import { useMutation } from "@tanstack/react-query";
import { sellerApplicationActionsApi } from "@/features/seller/application/api/seller-application-actions.api";
import type {
  SellerActionBody, SubmitSellerApplication,
} from "@/features/seller/contracts/seller-application-actions.schema";
import { sellerApplicationKeys } from "@/features/seller/shared/query-keys/seller-application.keys";
import { useSyncSellerApplication } from "@/features/seller/application/hooks/use-sync-seller-application";

type Action<T> = { applicationId: string; body: T };

export function useSubmitSellerApplication() {
  const sync = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.submit(),
    mutationFn: ({ applicationId, body }: Action<SubmitSellerApplication>) =>
      sellerApplicationActionsApi.submit(applicationId, body),
    onSuccess: sync,
  });
}

export function useCancelSellerApplication() {
  const sync = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.cancel(),
    mutationFn: ({ applicationId, body }: Action<SellerActionBody>) =>
      sellerApplicationActionsApi.cancel(applicationId, body),
    onSuccess: sync,
  });
}

export function useReopenSellerApplication() {
  const sync = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.reopen(),
    mutationFn: ({ applicationId, body }: Action<SellerActionBody>) =>
      sellerApplicationActionsApi.reopen(applicationId, body),
    onSuccess: sync,
  });
}

export function useStartSellerProfileUpdate() {
  const sync = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.profileUpdate(),
    mutationFn: ({ applicationId, body }: Action<SellerActionBody>) =>
      sellerApplicationActionsApi.startProfileUpdate(applicationId, body),
    onSuccess: sync,
  });
}

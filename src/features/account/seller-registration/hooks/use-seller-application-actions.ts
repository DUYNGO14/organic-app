import { useMutation } from "@tanstack/react-query";
import { sellerApplicationActionsApi } from "../api/seller-application-actions.api";
import type {
  SellerRevisionRequest, SubmitSellerApplication,
} from "../schemas/seller-application-actions.schema";
import { sellerApplicationKeys } from "./seller-application.keys";
import { useSyncSellerApplication } from "./use-sync-seller-application";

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
    mutationFn: ({ applicationId, body }: Action<SellerRevisionRequest>) =>
      sellerApplicationActionsApi.cancel(applicationId, body),
    onSuccess: sync,
  });
}

export function useReopenSellerApplication() {
  const sync = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.reopen(),
    mutationFn: ({ applicationId, body }: Action<SellerRevisionRequest>) =>
      sellerApplicationActionsApi.reopen(applicationId, body),
    onSuccess: sync,
  });
}

export function useStartSellerProfileUpdate() {
  const sync = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.profileUpdate(),
    mutationFn: ({ applicationId, body }: Action<SellerRevisionRequest>) =>
      sellerApplicationActionsApi.startProfileUpdate(applicationId, body),
    onSuccess: sync,
  });
}

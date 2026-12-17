import { useMutation } from "@tanstack/react-query";
import { sellerApplicationApi } from "../api/seller-application.api";
import type {
  SaveSellerContact,
  SaveSellerDocuments,
  SaveSellerLegal,
  SaveSellerShop,
} from "../schemas/seller-application-requests.schema";
import { sellerApplicationKeys } from "./seller-application.keys";
import { useSyncSellerApplication } from "./use-sync-seller-application";

type SaveVariables<T> = { applicationId: string; body: T };

export function useSaveSellerShop() {
  const invalidate = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.saveShop(),
    mutationFn: ({ applicationId, body }: SaveVariables<SaveSellerShop>) =>
      sellerApplicationApi.saveShop(applicationId, body),
    onSuccess: invalidate,
  });
}

export function useSaveSellerLegal() {
  const invalidate = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.saveLegal(),
    mutationFn: ({ applicationId, body }: SaveVariables<SaveSellerLegal>) =>
      sellerApplicationApi.saveLegal(applicationId, body),
    onSuccess: invalidate,
  });
}

export function useSaveSellerDocuments() {
  const invalidate = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.saveDocuments(),
    mutationFn: ({ applicationId, body }: SaveVariables<SaveSellerDocuments>) =>
      sellerApplicationApi.saveDocuments(applicationId, body),
    onSuccess: invalidate,
  });
}

export function useSaveSellerContact() {
  const invalidate = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.saveContact(),
    mutationFn: ({ applicationId, body }: SaveVariables<SaveSellerContact>) =>
      sellerApplicationApi.saveContact(applicationId, body),
    onSuccess: invalidate,
  });
}

import { useMutation } from "@tanstack/react-query";
import { sellerRegistrationMediaApi } from "@/features/seller/shared/api/seller-registration-media.api";
import type {
  LinkRegistrationMedia, LinkSellerMedia, SellerMediaAccess,
} from "@/features/seller/contracts/seller-registration-media.schema";
import { sellerRegistrationMediaKeys } from "@/features/seller/deferred/hooks/seller-registration-media.keys";

export function useCheckSellerRegistrationMediaAccess() {
  return useMutation({
    mutationKey: sellerRegistrationMediaKeys.registrationAccess(),
    mutationFn: sellerRegistrationMediaApi.checkRegistrationAccess,
  });
}

export function useLinkSellerRegistrationMedia() {
  return useMutation({
    mutationKey: sellerRegistrationMediaKeys.linkRegistration(),
    mutationFn: ({ applicationId, body }: { applicationId: string; body: LinkRegistrationMedia }) =>
      sellerRegistrationMediaApi.linkRegistration(applicationId, body),
  });
}

export function useCheckSellerApplicationMediaAccess() {
  return useMutation({
    mutationKey: sellerRegistrationMediaKeys.applicationAccess(),
    mutationFn: ({ applicationId, body }: { applicationId: string; body?: SellerMediaAccess }) =>
      sellerRegistrationMediaApi.checkApplicationAccess(applicationId, body),
  });
}

export function useLinkSellerApplicationMedia() {
  return useMutation({
    mutationKey: sellerRegistrationMediaKeys.linkApplication(),
    mutationFn: ({ applicationId, body }: { applicationId: string; body: LinkSellerMedia }) =>
      sellerRegistrationMediaApi.linkApplication(applicationId, body),
  });
}

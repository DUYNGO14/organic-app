import { useMutation } from "@tanstack/react-query";
import { sellerApplicationOtpApi } from "@/features/seller/deferred/api/seller-application-otp.api";
import type {
  SendSellerApplicationOtp, VerifySellerApplicationOtp,
} from "@/features/seller/deferred/schemas/seller-application-otp.schema";
import { sellerApplicationKeys } from "@/features/seller/shared/query-keys/seller-application.keys";
import { useSyncSellerApplication } from "@/features/seller/application/hooks/use-sync-seller-application";

export function useSendSellerApplicationOtp() {
  return useMutation({
    mutationKey: sellerApplicationKeys.sendOtp(),
    mutationFn: ({ applicationId, body }: { applicationId: string; body: SendSellerApplicationOtp }) =>
      sellerApplicationOtpApi.send(applicationId, body),
  });
}

export function useVerifySellerApplicationOtp() {
  const sync = useSyncSellerApplication();
  return useMutation({
    mutationKey: sellerApplicationKeys.verifyOtp(),
    mutationFn: ({ applicationId, body }: { applicationId: string; body: VerifySellerApplicationOtp }) =>
      sellerApplicationOtpApi.verify(applicationId, body),
    onSuccess: sync,
  });
}

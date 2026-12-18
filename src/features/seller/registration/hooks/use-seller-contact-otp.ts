import { useMutation } from "@tanstack/react-query";
import { sellerContactOtpApi } from "../api/seller-contact-otp.api";
import { sellerContactOtpKeys } from "./seller-contact-otp.keys";

const options = { meta: { silent: true }, gcTime: 0, networkMode: "always", retry: false } as const;

export const useSendSellerContactOtp = () => useMutation({
  ...options,
  mutationKey: sellerContactOtpKeys.send(),
  mutationFn: sellerContactOtpApi.send,
});

export const useVerifySellerContactOtp = () => useMutation({
  ...options,
  mutationKey: sellerContactOtpKeys.verify(),
  mutationFn: sellerContactOtpApi.verify,
});

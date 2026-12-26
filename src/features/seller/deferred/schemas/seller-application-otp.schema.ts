import { z } from "zod";
import { sellerObjectIdSchema } from "@/features/seller/contracts/seller-onboarding.schema";

export const sellerOtpChannelSchema = z.enum(["EMAIL", "PHONE"]);
export const sendSellerApplicationOtpSchema = z.object({
  channel: sellerOtpChannelSchema,
  destination: z.string().min(1),
});
export const verifySellerApplicationOtpSchema = sendSellerApplicationOtpSchema.extend({
  challengeId: sellerObjectIdSchema,
  code: z.string().regex(/^\d{6}$/, "Mã OTP phải gồm đúng 6 chữ số"),
});
export const sellerApplicationOtpChallengeSchema = z.object({
  challengeId: z.string(),
  channel: sellerOtpChannelSchema,
  expiresAt: z.string(),
  resendAt: z.string(),
});

export type SendSellerApplicationOtp = z.infer<typeof sendSellerApplicationOtpSchema>;
export type VerifySellerApplicationOtp = z.infer<typeof verifySellerApplicationOtpSchema>;

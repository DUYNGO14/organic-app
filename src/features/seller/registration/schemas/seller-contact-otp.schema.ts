import { z } from "zod";

export const sellerContactPurpose = "SELLER_CONTACT" as const;

export const sellerContactOtpSchema = z.object({
  purpose: z.literal(sellerContactPurpose),
  requestId: z.string().min(1),
  expiresAt: z.iso.datetime({ offset: true }),
  codeExpiresAt: z.iso.datetime({ offset: true }),
  resendAt: z.iso.datetime({ offset: true }),
});

export const sellerContactVerifiedSchema = z.object({
  purpose: z.literal(sellerContactPurpose),
  email: z.email(),
  verificationToken: z.string().min(1),
  expiresAt: z.iso.datetime({ offset: true }),
});

export type SellerContactOtp = z.infer<typeof sellerContactOtpSchema>;

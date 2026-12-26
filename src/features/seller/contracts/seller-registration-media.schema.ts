import { z } from "zod";
import {
  sellerUploadReceiptSchema,
} from "@/features/seller/contracts/seller-application-requests.schema";
import { sellerObjectIdSchema } from "@/features/seller/contracts/seller-onboarding.schema";

export const registrationMediaAccessSchema = z.object({
  userId: z.string(), authorized: z.literal(true),
});
export const linkRegistrationMediaSchema = z.object({
  uploads: z.array(sellerUploadReceiptSchema).min(1),
});
export const sellerMediaAccessSchema = z.object({ mediaId: sellerObjectIdSchema.optional() });
export const sellerMediaAccessResultSchema = z.object({
  applicationId: z.string(), revision: z.coerce.number(),
  userId: z.string().optional(), authorized: z.literal(true), mediaPurpose: z.string().optional(),
});
export const linkSellerMediaSchema = z.object({
  mediaId: sellerObjectIdSchema,
});
export const linkedSellerMediaSchema = z.object({
  id: z.string(), revision: z.coerce.number(),
});
export const linkedRegistrationMediaSchema = z.object({ revision: z.coerce.number() });

export type LinkRegistrationMedia = z.infer<typeof linkRegistrationMediaSchema>;
export type SellerMediaAccess = z.infer<typeof sellerMediaAccessSchema>;
export type LinkSellerMedia = z.infer<typeof linkSellerMediaSchema>;

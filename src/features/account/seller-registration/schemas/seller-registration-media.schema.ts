import { z } from "zod";
import {
  sellerRevisionSchema, sellerUploadReceiptSchema,
} from "./seller-application-requests.schema";
import { sellerObjectIdSchema } from "./seller-onboarding.schema";

export const registrationMediaAccessSchema = z.object({
  userId: z.string(), authorized: z.literal(true),
});
export const linkRegistrationMediaSchema = sellerRevisionSchema.extend({
  uploads: z.array(sellerUploadReceiptSchema).min(1),
});
export const sellerMediaAccessSchema = z.object({ mediaId: sellerObjectIdSchema.optional() });
export const sellerMediaAccessResultSchema = z.object({
  applicationId: z.string(), revision: z.coerce.number(),
  authorized: z.literal(true), mediaPurpose: z.string().optional(),
});
export const linkSellerMediaSchema = sellerRevisionSchema.extend({
  mediaId: sellerObjectIdSchema,
  receipt: z.string().regex(/^[a-f\d]{64}$/i),
});
export const linkedSellerMediaSchema = z.object({
  id: z.string(), revision: z.coerce.number(),
});
export const linkedRegistrationMediaSchema = z.object({ revision: z.coerce.number() });

export type LinkRegistrationMedia = z.infer<typeof linkRegistrationMediaSchema>;
export type SellerMediaAccess = z.infer<typeof sellerMediaAccessSchema>;
export type LinkSellerMedia = z.infer<typeof linkSellerMediaSchema>;

import { z } from "zod";
import { sellerApplicationStatusSchema, sellerLegalTypeSchema, sellerStepSchema } from "@/features/seller/contracts/seller-onboarding.schema";

export const sellerNextActionSchema = z.enum([
  "START_APPLICATION",
  "CONTINUE_APPLICATION",
  "UPDATE_APPLICATION",
  "WAIT_FOR_REVIEW",
  "VIEW_REJECTION",
  "OPEN_SELLER_CENTER",
  "SELLER_SUSPENDED",
  "SELLER_CLOSED",
]);

const sellerSchema = z.object({
  id: z.string(),
  code: z.string().optional(),
  ownerUserId: z.string().optional(),
  applicationId: z.string().nullish(),
  status: z.enum(["ACTIVE", "SUSPENDED", "CLOSED"]),
  legalType: sellerLegalTypeSchema.nullish(),
  shopInfo: z.object({
    name: z.string().nullish(),
    slug: z.string().nullish(),
    description: z.string().nullish(),
    logoId: z.string().nullish(),
    coverId: z.string().nullish(),
    logoPath: z.string().nullish(),
    coverPath: z.string().nullish(),
    logoUrl: z.string().nullish(),
    coverUrl: z.string().nullish(),
  }).nullish(),
  verifiedAt: z.string().nullish(),
  verifiedBy: z.string().nullish(),
  suspendedAt: z.string().nullish(),
  suspendedBy: z.string().nullish(),
  suspensionReason: z.string().nullish(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const sellerOnboardingStatusSchema = z.object({
  hasSeller: z.boolean(),
  seller: sellerSchema.nullable(),
  owner: z.object({
    id: z.string(),
    fullname: z.string().nullish(),
    displayName: z.string().nullish(),
    email: z.string().nullish(),
  }).nullable(),
  application: z.object({
    id: z.string(),
    code: z.string().optional(),
    status: sellerApplicationStatusSchema,
    shopInfo: z.object({ name: z.string().nullish() }).nullish(),
    currentStep: sellerStepSchema.nullish(),
    revision: z.coerce.number().optional(),
    submissionCount: z.coerce.number().optional(),
    sellerId: z.string().nullish(),
    isProfileUpdate: z.boolean().optional(),
    review: z.object({
      reasonCode: z.string().optional(),
      reason: z.string().optional(),
      issues: z.array(z.object({
        code: z.string(), message: z.string(), fieldPath: z.string().optional(),
      })).optional(),
    }).nullish(),
    firstSubmittedAt: z.string().nullish(),
    submittedAt: z.string().nullish(),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
  }).nullable(),
  membership: z.object({
    id: z.string(),
    sellerId: z.string(),
    userId: z.string(),
    role: z.literal("OWNER"),
    status: z.enum(["ACTIVE", "INACTIVE"]),
    joinedAt: z.string().optional(),
  }).nullable(),
  nextAction: sellerNextActionSchema,
  allowReapply: z.boolean(),
});

export type SellerOnboardingStatus = z.infer<typeof sellerOnboardingStatusSchema>;
export type SellerNextAction = z.infer<typeof sellerNextActionSchema>;

export function isActiveSeller(status: SellerOnboardingStatus | undefined) {
  return status?.hasSeller === true && status.seller?.status === "ACTIVE";
}

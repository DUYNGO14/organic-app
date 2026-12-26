import { z } from "zod";
import { sellerIssueSchema } from "@/features/seller/contracts/seller-application.schema";
import { sellerApplicationStatusSchema, sellerStepSchema } from "@/features/seller/contracts/seller-onboarding.schema";

export const sellerApplicationHistorySchema = z.object({
  items: z.array(z.object({
    id: z.string(),
    shopInfo: z.object({ name: z.string().nullish() }).nullish(),
    isProfileUpdate: z.boolean().optional(),
    code: z.string(),
    status: sellerApplicationStatusSchema,
    currentStep: sellerStepSchema,
    revision: z.coerce.number(),
    createdAt: z.string(),
    submittedAt: z.string().nullish(),
    review: z.object({
      reasonCode: z.string().optional(),
      reason: z.string().optional(),
      issues: z.array(sellerIssueSchema).optional(),
    }).nullish(),
  })),
  total: z.coerce.number(),
  page: z.coerce.number(),
  limit: z.coerce.number(),
});

export const sellerValidationResultSchema = z.object({
  valid: z.boolean(),
  completedSteps: z.array(sellerStepSchema),
  errors: z.array(sellerIssueSchema.extend({ step: sellerStepSchema })),
});

export type SellerApplicationHistory = z.infer<typeof sellerApplicationHistorySchema>;
export type SellerValidationResult = z.infer<typeof sellerValidationResultSchema>;

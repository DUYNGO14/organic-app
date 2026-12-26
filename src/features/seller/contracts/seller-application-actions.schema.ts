import { z } from "zod";
import { sellerMutationBodySchema } from "@/features/seller/contracts/seller-application-requests.schema";

export const submitSellerApplicationSchema = sellerMutationBodySchema.extend({
  termsAcceptance: z.object({
    accepted: z.literal(true),
    termsVersion: z.string().min(1),
    privacyPolicyVersion: z.string().min(1),
  }),
});

export type SellerActionBody = z.infer<typeof sellerMutationBodySchema>;
export type SubmitSellerApplication = z.infer<typeof submitSellerApplicationSchema>;

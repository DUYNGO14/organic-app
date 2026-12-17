import { z } from "zod";
import { sellerRevisionSchema } from "./seller-application-requests.schema";

export const submitSellerApplicationSchema = sellerRevisionSchema.extend({
  termsAcceptance: z.object({
    accepted: z.literal(true),
    termsVersion: z.string().min(1),
    privacyPolicyVersion: z.string().min(1),
  }),
});

export type SellerRevisionRequest = z.infer<typeof sellerRevisionSchema>;
export type SubmitSellerApplication = z.infer<typeof submitSellerApplicationSchema>;

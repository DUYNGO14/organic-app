import api from "@/lib/axios";
import { z } from "zod";
import {
  sellerContactOtpSchema,
  sellerContactPurpose,
  sellerContactVerifiedSchema,
} from "@/features/seller/registration/schemas/seller-contact-otp.schema";

const sentResponseSchema = z.object({
  success: z.literal(true),
  code: z.literal("VERIFICATION_CODE_SENT"),
  data: sellerContactOtpSchema,
});

const verifiedResponseSchema = z.object({
  success: z.literal(true),
  code: z.literal("EMAIL_VERIFIED"),
  data: sellerContactVerifiedSchema,
});

export const sellerContactOtpApi = {
  send: async (email: string) => {
    const { data } = await api.post<z.infer<typeof sentResponseSchema>>("/email/send-otp", {
      username: email,
      purpose: sellerContactPurpose,
    });
    return sentResponseSchema.parse(data).data;
  },
  verify: async ({ requestId, code }: { requestId: string; code: string }) => {
    const { data } = await api.post<z.infer<typeof verifiedResponseSchema>>("/email/verify-otp", {
      requestId,
      code,
      purpose: sellerContactPurpose,
    });
    return verifiedResponseSchema.parse(data).data;
  },
};

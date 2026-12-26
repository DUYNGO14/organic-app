import api from "@/lib/axios";
import type { AxiosRequestConfig } from "axios";
import { z } from "zod";
import {
  sellerApplicationOtpChallengeSchema, sendSellerApplicationOtpSchema,
  verifySellerApplicationOtpSchema,
  type SendSellerApplicationOtp, type VerifySellerApplicationOtp,
} from "@/features/seller/deferred/schemas/seller-application-otp.schema";
import { sellerApplicationSchema } from "@/features/seller/contracts/seller-application.schema";
import { sellerObjectIdSchema } from "@/features/seller/contracts/seller-onboarding.schema";

const sessionConfig: AxiosRequestConfig & { requireSession: true } = { requireSession: true };
const sendResponse = z.object({ success: z.literal(true), data: sellerApplicationOtpChallengeSchema });
const verifyResponse = z.object({ success: z.literal(true), data: sellerApplicationSchema });
const path = (id: string, action: string) =>
  `/seller/applications/${sellerObjectIdSchema.parse(id)}/contact/otp/${action}`;

export const sellerApplicationOtpApi = {
  send: async (id: string, body: SendSellerApplicationOtp) => {
    const { data } = await api.post<z.infer<typeof sendResponse>>(
      path(id, "send"), sendSellerApplicationOtpSchema.parse(body), sessionConfig,
    );
    return sendResponse.parse(data).data;
  },
  verify: async (id: string, body: VerifySellerApplicationOtp) => {
    const { data } = await api.post<z.infer<typeof verifyResponse>>(
      path(id, "verify"), verifySellerApplicationOtpSchema.parse(body), sessionConfig,
    );
    return verifyResponse.parse(data).data;
  },
};

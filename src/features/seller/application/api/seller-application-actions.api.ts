import api from "@/lib/axios";
import type { AxiosRequestConfig } from "axios";
import { z } from "zod";
import {
  submitSellerApplicationSchema,
  type SellerActionBody,
  type SubmitSellerApplication,
} from "@/features/seller/contracts/seller-application-actions.schema";
import { sellerMutationBodySchema } from "@/features/seller/contracts/seller-application-requests.schema";
import { sellerApplicationSchema } from "@/features/seller/contracts/seller-application.schema";
import { sellerObjectIdSchema } from "@/features/seller/contracts/seller-onboarding.schema";

const responseSchema = z.object({
  success: z.literal(true),
  data: sellerApplicationSchema,
});
const sessionConfig: AxiosRequestConfig & { requireSession: true } = {
  requireSession: true,
};
const path = (id: string, action: string) =>
  `/seller/applications/${sellerObjectIdSchema.parse(id)}/${action}`;

export const sellerApplicationActionsApi = {
  submit: async (id: string, body: SubmitSellerApplication) => {
    const { data } = await api.post<z.infer<typeof responseSchema>>(
      path(id, "submit"),
      submitSellerApplicationSchema.parse(body),
      sessionConfig,
    );
    return responseSchema.parse(data).data;
  },
  cancel: async (id: string, body: SellerActionBody) => {
    const { data } = await api.post<z.infer<typeof responseSchema>>(
      path(id, "cancel"),
      sellerMutationBodySchema.parse(body),
      sessionConfig,
    );
    return responseSchema.parse(data).data;
  },
  reopen: async (id: string, body: SellerActionBody) => {
    const { data } = await api.post<z.infer<typeof responseSchema>>(
      path(id, "reopen"),
      sellerMutationBodySchema.parse(body),
      sessionConfig,
    );
    return responseSchema.parse(data).data;
  },
  startProfileUpdate: async (id: string, body: SellerActionBody) => {
    const { data } = await api.post<z.infer<typeof responseSchema>>(
      path(id, "profile-update"),
      sellerMutationBodySchema.parse(body),
      sessionConfig,
    );
    return responseSchema.parse(data).data;
  },
};

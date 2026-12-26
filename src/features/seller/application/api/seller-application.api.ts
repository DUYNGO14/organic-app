import api, { getWithSession } from "@/lib/axios";
import type { AxiosRequestConfig } from "axios";
import { z } from "zod";
import {
  createSellerApplicationSchema,
  saveSellerContactSchema,
  saveSellerDocumentsSchema,
  saveSellerLegalSchema,
  saveSellerShopSchema,
  sellerHistoryParamsSchema,
  type CreateSellerApplication,
  type SaveSellerContact,
  type SaveSellerDocuments,
  type SaveSellerLegal,
  type SaveSellerShop,
} from "@/features/seller/contracts/seller-application-requests.schema";
import {
  sellerApplicationHistorySchema,
  sellerValidationResultSchema,
} from "@/features/seller/contracts/seller-application-results.schema";
import { sellerApplicationSchema } from "@/features/seller/contracts/seller-application.schema";
import { sellerObjectIdSchema } from "@/features/seller/contracts/seller-onboarding.schema";

const applicationResponseSchema = z.object({
  success: z.literal(true),
  data: sellerApplicationSchema,
});
const historyResponseSchema = z.object({
  success: z.literal(true),
  data: sellerApplicationHistorySchema,
});
const validationResponseSchema = z.object({
  success: z.literal(true),
  data: sellerValidationResultSchema,
});
const sessionConfig: AxiosRequestConfig & { requireSession: true } = {
  requireSession: true,
};
const applicationPath = (applicationId: string) =>
  `/seller/applications/${sellerObjectIdSchema.parse(applicationId)}`;

export const sellerApplicationApi = {
  create: async (body: CreateSellerApplication) => {
    const { data } = await api.post<z.infer<typeof applicationResponseSchema>>(
      "/seller/applications",
      createSellerApplicationSchema.parse(body),
      sessionConfig,
    );
    return applicationResponseSchema.parse(data).data;
  },
  get: async (applicationId: string, signal?: AbortSignal) => {
    const { data } = await getWithSession<
      z.infer<typeof applicationResponseSchema>
    >(applicationPath(applicationId), { signal });
    return applicationResponseSchema.parse(data).data;
  },
  getHistory: async (
    params: { page: number; limit?: number },
    signal?: AbortSignal,
  ) => {
    const { data } = await getWithSession<
      z.infer<typeof historyResponseSchema>
    >("/seller/applications", {
      params: sellerHistoryParamsSchema.parse(params),
      signal,
    });
    return historyResponseSchema.parse(data).data;
  },
  getValidation: async (applicationId: string, signal?: AbortSignal) => {
    const { data } = await getWithSession<
      z.infer<typeof validationResponseSchema>
    >(`${applicationPath(applicationId)}/validation`, { signal });
    return validationResponseSchema.parse(data).data;
  },
  saveShop: async (applicationId: string, body: SaveSellerShop) => {
    const { data } = await api.patch<z.infer<typeof applicationResponseSchema>>(
      `${applicationPath(applicationId)}/shop`,
      saveSellerShopSchema.parse(body),
      sessionConfig,
    );
    return applicationResponseSchema.parse(data).data;
  },
  saveLegal: async (applicationId: string, body: SaveSellerLegal) => {
    const { data } = await api.patch<z.infer<typeof applicationResponseSchema>>(
      `${applicationPath(applicationId)}/legal`,
      saveSellerLegalSchema.parse(body),
      sessionConfig,
    );
    return applicationResponseSchema.parse(data).data;
  },
  saveDocuments: async (applicationId: string, body: SaveSellerDocuments) => {
    const { data } = await api.patch<z.infer<typeof applicationResponseSchema>>(
      `${applicationPath(applicationId)}/documents`,
      saveSellerDocumentsSchema.parse(body),
      sessionConfig,
    );
    return applicationResponseSchema.parse(data).data;
  },
  saveContact: async (applicationId: string, body: SaveSellerContact) => {
    const { data } = await api.patch<z.infer<typeof applicationResponseSchema>>(
      `${applicationPath(applicationId)}/contact`,
      saveSellerContactSchema.parse(body),
      sessionConfig,
    );
    return applicationResponseSchema.parse(data).data;
  },
};

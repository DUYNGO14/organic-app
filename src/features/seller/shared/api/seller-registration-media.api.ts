import api from "@/lib/axios";
import type { AxiosRequestConfig } from "axios";
import { z } from "zod";
import {
  linkRegistrationMediaSchema, linkedRegistrationMediaSchema,
  linkSellerMediaSchema, linkedSellerMediaSchema,
  registrationMediaAccessSchema, sellerMediaAccessResultSchema,
  sellerMediaAccessSchema,
  type LinkRegistrationMedia, type LinkSellerMedia, type SellerMediaAccess,
} from "@/features/seller/contracts/seller-registration-media.schema";
import { sellerObjectIdSchema } from "@/features/seller/contracts/seller-onboarding.schema";

const sessionConfig: AxiosRequestConfig & { requireSession: true } = { requireSession: true };
const envelope = <T extends z.ZodType>(schema: T) =>
  z.object({ success: z.literal(true), data: schema });
const path = (id: string, suffix: string) =>
  `/seller/applications/${sellerObjectIdSchema.parse(id)}/${suffix}`;

export const sellerRegistrationMediaApi = {
  checkRegistrationAccess: async () => {
    const { data } = await api.post<z.infer<ReturnType<typeof envelope<typeof registrationMediaAccessSchema>>>>(
      "/seller/registration/media-access", undefined, sessionConfig,
    );
    return envelope(registrationMediaAccessSchema).parse(data).data;
  },
  linkRegistration: async (id: string, body: LinkRegistrationMedia) => {
    const { data } = await api.post<z.infer<ReturnType<typeof envelope<typeof linkedRegistrationMediaSchema>>>>(
      path(id, "registration-media"), linkRegistrationMediaSchema.parse(body), sessionConfig,
    );
    return envelope(linkedRegistrationMediaSchema).parse(data).data;
  },
  checkApplicationAccess: async (id: string, body: SellerMediaAccess = {}) => {
    const { data } = await api.post<z.infer<ReturnType<typeof envelope<typeof sellerMediaAccessResultSchema>>>>(
      path(id, "media-access"), sellerMediaAccessSchema.parse(body), sessionConfig,
    );
    return envelope(sellerMediaAccessResultSchema).parse(data).data;
  },
  linkApplication: async (id: string, body: LinkSellerMedia) => {
    const { data } = await api.post<z.infer<ReturnType<typeof envelope<typeof linkedSellerMediaSchema>>>>(
      path(id, "media-links"), linkSellerMediaSchema.parse(body), sessionConfig,
    );
    return envelope(linkedSellerMediaSchema).parse(data).data;
  },
};

import api, { getWithSession } from "@/lib/axios";
import type { AxiosRequestConfig } from "axios";
import { z } from "zod";
import {
  sellerContextSchema, sellerSchema, sellerShopMediaAccessSchema,
  sellerShopMediaLinkResultSchema, sellerShopMediaLinkSchema,
  updateSellerShopSchema, type UpdateSellerShop,
} from "@/features/seller/shop/schemas/seller-me.schema";
import type { LinkSellerMedia } from "@/features/seller/contracts/seller-registration-media.schema";

const sessionConfig: AxiosRequestConfig & { requireSession: true } = { requireSession: true };
const envelope = <T extends z.ZodType>(schema: T) =>
  z.object({ success: z.literal(true), data: schema });

export const sellerMeApi = {
  get: async (signal?: AbortSignal) => {
    const { data } = await getWithSession<z.infer<ReturnType<typeof envelope<typeof sellerContextSchema>>>>("/seller/me", { signal });
    return envelope(sellerContextSchema).parse(data).data;
  },
  checkMediaAccess: async () => {
    const { data } = await api.post<z.infer<ReturnType<typeof envelope<typeof sellerShopMediaAccessSchema>>>>("/seller/me/media-access", undefined, sessionConfig);
    return envelope(sellerShopMediaAccessSchema).parse(data).data;
  },
  linkMedia: async (body: LinkSellerMedia) => {
    const { data } = await api.post<z.infer<ReturnType<typeof envelope<typeof sellerShopMediaLinkResultSchema>>>>(
      "/seller/me/media-links", sellerShopMediaLinkSchema.parse(body), sessionConfig,
    );
    return envelope(sellerShopMediaLinkResultSchema).parse(data).data;
  },
  updateShop: async (body: UpdateSellerShop) => {
    const { data } = await api.patch<z.infer<ReturnType<typeof envelope<typeof sellerSchema>>>>(
      "/seller/me/shop", updateSellerShopSchema.parse(body), sessionConfig,
    );
    return envelope(sellerSchema).parse(data).data;
  },
};

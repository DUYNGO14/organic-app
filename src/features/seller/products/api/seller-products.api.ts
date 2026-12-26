import { productLifecycleApi } from '@/features/seller/products/api/product-lifecycle.api';
import { parseProductResponse } from '@/features/seller/products/api/parse-product-response';
import api, { getWithSession } from "@/lib/axios";
import type { AxiosRequestConfig } from "axios";
import { z } from "zod";
import type { ProductDraftInput } from "@/features/seller/products/schemas/product-draft.schema";
import {
  sellerCategorySchema,
  sellerProductConfigSchema,
  sellerProductPageSchema,
  sellerProductSchema,
  sellerProductSchemaSchema,
  type SellerProductConfig,
  type SellerProductFormSchema,
  type SellerProduct,
  type SellerProductRow,
} from "@/features/seller/products/schemas/seller-product.schema";

const response = <T extends z.ZodType>(schema: T) =>
  z.object({ success: z.literal(true), data: schema });
export type { ProductDraftInput } from "@/features/seller/products/schemas/product-draft.schema";
const configResponse = response(sellerProductConfigSchema);
const categoriesResponse = response(z.array(sellerCategorySchema));
const formSchemaResponse = response(sellerProductSchemaSchema);
const productResponse = response(sellerProductSchema);
const pageResponse = response(sellerProductPageSchema);
const sessionConfig: AxiosRequestConfig & { requireSession: true } = {
  requireSession: true,
};

export type ProductListParams = {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  moderationStatus?: string;
  saleStatus?: string;
};

export const sellerProductsApi = {
  config: async (signal?: AbortSignal): Promise<SellerProductConfig> => {
    const { data } = await getWithSession<unknown>("/seller/products/config", {
      signal,
    });
    return configResponse.parse(data).data;
  },
  categories: async (signal?: AbortSignal): Promise<z.infer<typeof sellerCategorySchema>[]> => {
    const { data } = await getWithSession<unknown>("/seller/categories", {
      signal,
    });
    return categoriesResponse.parse(data).data;
  },
  schema: async (
    categoryId: string,
    signal?: AbortSignal,
  ): Promise<SellerProductFormSchema> => {
    const { data } = await getWithSession<unknown>(
      `/seller/categories/${encodeURIComponent(categoryId)}/product-schema`,
      { signal },
    );
    return formSchemaResponse.parse(data).data;
  },
  lookups: async (
    type: "brand" | "origin",
    options: { categoryId?: string; q?: string } = {},
    signal?: AbortSignal,
  ) => {
    const { data } = await getWithSession<unknown>("/seller/product-lookups", {
      params: { type, ...options },
      signal,
    });
    return response(
      z.array(
        z
          .object({
            id: z.string(),
            label: z.string(),
            verificationStatus: z.string().optional(),
            isoCode: z.string().optional(),
          })
          .passthrough(),
      ),
    ).parse(data).data;
  },
  list: async (
    params: ProductListParams,
    signal?: AbortSignal,
  ): Promise<{
    items: SellerProductRow[];
    total: number;
    page: number;
    limit: number;
  }> => {
    const { data } = await getWithSession<unknown>("/seller/products", {
      params,
      signal,
    });
    return pageResponse.parse(data).data;
  },
  detail: async (id: string, signal?: AbortSignal): Promise<SellerProduct> => {
    const { data } = await getWithSession<unknown>(
      `/seller/products/${encodeURIComponent(id)}`,
      { signal },
    );
    return parseProductResponse(productResponse, data).data;
  },
  create: async (body: ProductDraftInput) => {
    const { data } = await api.post<unknown>(
      "/seller/products",
      body,
      sessionConfig,
    );
    return parseProductResponse(productResponse, data).data;
  },
  save: async (id: string, body: ProductDraftInput) => {
    const { data } = await api.patch<unknown>(
      `/seller/products/${encodeURIComponent(id)}`,
      body,
      sessionConfig,
    );
    return parseProductResponse(productResponse, data).data;
  },
  submit: async (
    id: string,
    expectedVersion: number,
    schemaVersion: string,
  ) => {
    const { data } = await api.post<unknown>(
      `/seller/products/${encodeURIComponent(id)}/submit`,
      {
        expectedVersion,
        schemaVersion,
        idempotencyKey: `submit-${id}-${expectedVersion}`,
      },
      sessionConfig,
    );
    return parseProductResponse(productResponse, data).data;
  },
  ...productLifecycleApi,
};

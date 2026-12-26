import api from '@/lib/axios';
import type { AxiosRequestConfig } from 'axios';
import { z } from 'zod';
import { sellerProductSchema } from '@/features/seller/products/schemas/seller-product.schema';
import { parseProductResponse } from '@/features/seller/products/api/parse-product-response';
const productResponse = z.object({ success: z.literal(true), data: sellerProductSchema });
const sessionConfig: AxiosRequestConfig & { requireSession: true } = { requireSession: true };
export const productLifecycleApi = {
  remove: async (id: string, expectedVersion: number) =>
    api.delete(`/seller/products/${encodeURIComponent(id)}`, {
      ...sessionConfig,
      data: { expectedVersion },
    }),
  duplicate: async (id: string, idempotencyKey: string) => {
    const { data } = await api.post<unknown>(
      `/seller/products/${encodeURIComponent(id)}/duplicate`,
      { idempotencyKey },
      sessionConfig,
    );
    return parseProductResponse(productResponse, data).data;
  },
  pause: async (id: string, expectedVersion: number) => {
    const { data } = await api.post<unknown>(
      `/seller/products/${encodeURIComponent(id)}/pause`,
      { expectedVersion },
      sessionConfig,
    );
    return parseProductResponse(productResponse, data).data;
  },
  resume: async (id: string, expectedVersion: number) => {
    const { data } = await api.post<unknown>(
      `/seller/products/${encodeURIComponent(id)}/resume`,
      { expectedVersion },
      sessionConfig,
    );
    return parseProductResponse(productResponse, data).data;
  },
  inventory: async (
    id: string,
    expectedVersion: number,
    items: { skuId: string; onHand: number; expectedVersion: number }[],
  ) => {
    const { data } = await api.post<unknown>(
      `/seller/products/${encodeURIComponent(id)}/inventory`,
      { expectedVersion, items },
      sessionConfig,
    );
    return parseProductResponse(productResponse, data).data;
  },
};

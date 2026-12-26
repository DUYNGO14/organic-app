import { useAuthStore } from "@/features/auth/public";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sellerProductsApi, type ProductListParams } from "@/features/seller/products/api/seller-products.api";
import { sellerProductKeys } from "@/features/seller/shared/query-keys/seller-products.keys";
import type { SellerProduct } from "@/features/seller/products/schemas/seller-product.schema";
import { useRef } from 'react';
import { newProductId } from '@/features/seller/products/utils/product-draft';
import Toast from 'react-native-toast-message';

const successMessages: Record<string, string> = {
  pause: 'Đã tạm ngưng bán sản phẩm', resume: 'Đã mở bán lại sản phẩm',
  duplicate: 'Đã nhân bản sản phẩm', delete: 'Đã xóa bản nháp',
};

export function useSellerProducts(params: ProductListParams = {}, enabled = true) {
  const userId = useAuthStore((state) => state.session?.userId) ?? "";
  return useQuery({
    queryKey: sellerProductKeys.list(userId, params),
    queryFn: ({ signal }) => sellerProductsApi.list(params, signal),
    enabled: Boolean(userId) && enabled,
  });
}

export function useSellerProduct(id?: string) {
  const userId = useAuthStore((state) => state.session?.userId) ?? "";
  return useQuery({
    queryKey: sellerProductKeys.detail(userId, id ?? ""),
    queryFn: ({ signal }) => sellerProductsApi.detail(id!, signal),
    enabled: Boolean(userId && id),
  });
}

export function useSellerProductConfig() {
  const userId = useAuthStore((state) => state.session?.userId) ?? "";
  return useQuery({
    queryKey: sellerProductKeys.config(userId),
    queryFn: ({ signal }) => sellerProductsApi.config(signal),
    enabled: Boolean(userId),
  });
}

export function useSellerCategories() {
  const userId = useAuthStore((state) => state.session?.userId) ?? "";
  return useQuery({
    queryKey: sellerProductKeys.categories(userId),
    queryFn: ({ signal }) => sellerProductsApi.categories(signal),
    enabled: Boolean(userId),
  });
}

export function useSellerProductSchema(categoryId?: string) {
  const userId = useAuthStore((state) => state.session?.userId) ?? "";
  return useQuery({
    queryKey: sellerProductKeys.schema(userId, categoryId ?? ""),
    queryFn: ({ signal }) => sellerProductsApi.schema(categoryId!, signal),
    enabled: Boolean(userId && categoryId),
  });
}

function useSellerProductAction<TVariables, TData = unknown>(action: string, run: (variables: TVariables) => Promise<TData>) {
  const client = useQueryClient();
  const userId = useAuthStore((state) => state.session?.userId) ?? "";
  return useMutation({
    mutationKey: sellerProductKeys.mutation(action),
    meta: { silent: true },
    retry: false,
    mutationFn: run,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: sellerProductKeys.all(userId) });
      Toast.show({ type: 'success', text1: successMessages[action] });
    },
  });
}

export const usePauseSellerProduct = () => useSellerProductAction<{ id: string; version: number }, SellerProduct>("pause", ({ id, version }) => sellerProductsApi.pause(id, version));
export const useResumeSellerProduct = () => useSellerProductAction<{ id: string; version: number }, SellerProduct>("resume", ({ id, version }) => sellerProductsApi.resume(id, version));
export function useDuplicateSellerProduct() {
  const userId = useAuthStore(state => state.session?.userId) ?? '';
  const requests = useRef(new Map<string, string>());
  return useSellerProductAction<{ id: string }, SellerProduct>('duplicate', async ({ id }) => {
    const actorKey = `${userId}:${id}`;
    const key = requests.current.get(actorKey) ?? newProductId();
    requests.current.set(actorKey, key);
    const copy = await sellerProductsApi.duplicate(id, key);
    requests.current.delete(actorKey);
    return copy;
  });
}
export const useDeleteSellerProduct = () => useSellerProductAction<{ id: string; version: number }>("delete", ({ id, version }) => sellerProductsApi.remove(id, version));

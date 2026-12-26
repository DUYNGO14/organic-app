import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from "@/features/auth/public";
import type { SellerProduct, SellerProductFormSchema } from '@/features/seller/products/schemas/seller-product.schema';
import type { ProductDraftInput } from '@/features/seller/products/schemas/product-draft.schema';
import { sellerProductsApi } from '@/features/seller/products/api/seller-products.api';
import { createProductSaveSession } from '@/features/seller/products/utils/product-save-session';
import { sellerProductKeys } from '@/features/seller/shared/query-keys/seller-products.keys';
export function useProductSave(product?: SellerProduct, schema?: SellerProductFormSchema) {
  const client = useQueryClient(), userId = useAuthStore(s => s.session?.userId) ?? '';
  const session = useRef<ReturnType<typeof createProductSaveSession> | null>(null);
  const mutation = useMutation({ mutationKey: sellerProductKeys.mutation('editor'), retry: false, meta: { silent: true },
    mutationFn: ({ body, submit }: { body: ProductDraftInput; submit: boolean }) => (session.current ??= createProductSaveSession(product, schema)).run(body, submit, {
      ...sellerProductsApi, onSaved: saved => { client.setQueryData(sellerProductKeys.detail(userId, saved.id), saved); },
    }),
    onSuccess: result => { if (result.status !== 'unchanged') void client.invalidateQueries({ queryKey: sellerProductKeys.all(userId) }); },
  });
  return { ...mutation, resetProduct: (fresh: SellerProduct) => { session.current = createProductSaveSession(fresh, schema); } };
}

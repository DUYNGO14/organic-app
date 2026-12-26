import { useEffect, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productDraftSchema, type ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import type { SellerProduct, SellerProductFormSchema } from '@/features/seller/products/schemas/seller-product.schema';
import { draftFromProduct, newProductDraft } from '@/features/seller/products/utils/product-draft';
import { applyProductFormSchema } from '@/features/seller/products/utils/product-fields';
import { useSellerProductSchema } from '@/features/seller/products/hooks/use-seller-products';
export function useProductForm(product?: SellerProduct, categoryId?: string) {
  const form = useForm<ProductDraft>({ mode: 'onChange', shouldUnregister: false, resolver: zodResolver(productDraftSchema), defaultValues: product ? draftFromProduct(product) : newProductDraft(categoryId) });
  const selected = useWatch({ control: form.control, name: 'categoryId' });
  const query = useSellerProductSchema(selected);
  const previous = useRef<SellerProductFormSchema | undefined>(undefined);
  const applied = useRef('');
  const { getValues, reset } = form;
  useEffect(() => {
    const next = query.data;
    if (!next || next.categoryId !== selected || applied.current === `${next.categoryId}:${next.schemaVersion}`) return;
    const current = getValues();
    const values = applyProductFormSchema(current, next, previous.current);
    reset(values, { keepDefaultValues: !!previous.current || !!product });
    previous.current = next; applied.current = `${next.categoryId}:${next.schemaVersion}`;
  }, [query.data, selected, getValues, reset, product]);
  return { form, schemaQuery: query };
}

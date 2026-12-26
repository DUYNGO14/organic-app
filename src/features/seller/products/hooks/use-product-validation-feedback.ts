import { useMemo } from 'react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import type { ProductDraft, ProductIssue } from '@/features/seller/products/schemas/product-draft.schema';
import type { SellerProduct, SellerProductConfig, SellerProductFormSchema } from '@/features/seller/products/schemas/seller-product.schema';
import { refreshProductIssues, snapshotProductIssues } from '@/features/seller/products/utils/product-validation-feedback';
import { validateProductDraft } from '@/features/seller/products/utils/validate-product-draft';

export function useProductValidationFeedback(form: UseFormReturn<ProductDraft>, config: SellerProductConfig, schema: SellerProductFormSchema | undefined, inventory: SellerProduct['inventory'] | undefined, wizardIssues: ProductIssue[], actionIssues: ProductIssue[], pending: Record<string, number> = {}) {
  const { control, getValues } = form;
  useWatch({ control, name: ['name', 'description', 'categoryId', 'mediaIds', 'attributes', 'compliance', 'variantAxes', 'skus', 'shipping'], disabled: !wizardIssues.length && !actionIssues.length });
  const wizard = useMemo(() => snapshotProductIssues(wizardIssues, getValues()), [wizardIssues, getValues]);
  const actions = useMemo(() => snapshotProductIssues(actionIssues, getValues()), [actionIssues, getValues]);
  const snapshots = [...wizard, ...actions];
  if (!snapshots.length) return [];
  if (!schema) return snapshots.map(snapshot => snapshot.issue);
  const draft = getValues();
  const current = validateProductDraft(draft, schema, config, true, inventory, pending);
  const visible = snapshots.filter(({ issue }) => issue.code !== 'INVALID_VALUE' || !pending[issue.fieldPath] || current.some(error => error.fieldPath === issue.fieldPath));
  return refreshProductIssues(visible, draft, current);
}

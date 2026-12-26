import { useFormContext, useWatch } from 'react-hook-form';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { validateProductDraft } from '@/features/seller/products/utils/validate-product-draft';

export function useProductFieldError(path: string, fallback?: string, descendants = false) {
  const { control, getValues } = useFormContext<ProductDraft>();
  const { issues, schema, config, product, uploads } = useProductEditor();
  const reported = issues.filter(issue => issue.fieldPath === path || (descendants && issue.fieldPath.startsWith(`${path}.`)));
  useWatch({ control, name: ['name', 'description', 'categoryId', 'mediaIds', 'attributes', 'compliance', 'variantAxes', 'skus', 'shipping'], disabled: !reported.length });
  if (!reported.length) return fallback;
  if (!schema) return reported[0].message;
  const current = validateProductDraft(getValues(), schema, config, true, product?.inventory, uploads?.pending);
  for (const issue of reported) {
    if (issue.code !== 'INVALID_VALUE') return issue.message;
    const invalid = current.find(error => error.fieldPath === issue.fieldPath);
    if (invalid) return invalid.message;
  }
  return fallback;
}

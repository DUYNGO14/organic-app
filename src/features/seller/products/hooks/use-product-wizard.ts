import { useCallback, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import type { ProductDraft, ProductIssue } from '@/features/seller/products/schemas/product-draft.schema';
import type { SellerProduct, SellerProductConfig, SellerProductFormSchema } from '@/features/seller/products/schemas/seller-product.schema';
import { productStepForPath, productStepIssues, productSteps } from '@/features/seller/products/utils/product-steps';
import { validateProductDraft } from '@/features/seller/products/utils/validate-product-draft';
export function useProductWizard(form: UseFormReturn<ProductDraft>, config: SellerProductConfig, schema?: SellerProductFormSchema, product?: SellerProduct, pending: Record<string, number> = {}) {
  const [step, setStep] = useState(0), [visited, setVisited] = useState(0), [issues, setIssues] = useState<ProductIssue[]>([]);
  const showIssues = useCallback((next: ProductIssue[]) => {
    if (!next.length) return;
    const target = productStepForPath(next[0].fieldPath);
    setStep(target); setVisited(current => Math.max(current, target));
  }, []);
  const previous = useCallback(() => setStep(current => Math.max(0, current - 1)), []);
  function advance(target: number) {
    if (!schema || target >= productSteps.length) return;
    const invalid = productStepIssues(validateProductDraft(form.getValues(), schema, config, true, product?.inventory, pending), target - 1, true);
    setIssues(invalid);
    if (invalid.length) { showIssues(invalid); return; }
    setStep(target); setVisited(current => Math.max(current, target));
  }
  const goTo = (target: number) => { if (target >= 0 && target <= visited) { if (target > step) advance(target); else setStep(target); } };
  return { step, visited, issues, showIssues, previous, next: () => advance(step + 1), goTo, jump: (path: string) => showIssues([{ fieldPath: path, code: '', message: '' }]) };
}

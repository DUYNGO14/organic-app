import type { UseFormReturn } from 'react-hook-form';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import type { ProductUploadJob } from '@/features/seller/products/types/product-upload.types';

export function commitProductUploads(form: UseFormReturn<ProductDraft>, target: string, categoryId: string | undefined, jobs: ProductUploadJob[], managed: Set<string>) {
  const ids = jobs.flatMap(job => job.mediaId ? [job.mediaId] : []);
  if (target === 'mediaIds') {
    const removed = form.getValues('mediaIds').filter(id => !ids.includes(id));
    form.setValue('mediaIds', ids, { shouldDirty: true, shouldValidate: true });
    if (removed.length) form.setValue('skus', form.getValues('skus').map(sku => sku.imageId && removed.includes(sku.imageId) ? { ...sku, imageId: undefined } : sku), { shouldDirty: true });
    return;
  }
  if (form.getValues('categoryId') !== categoryId) return;
  const [section, fieldId] = target.split('.');
  if (section !== 'attributes' && section !== 'compliance') return;
  const fields = form.getValues(section), current = fields.find(field => field.fieldId === fieldId)?.value;
  const existing = Array.isArray(current) ? current.filter((id): id is string => typeof id === 'string' && !managed.has(id)) : [];
  form.setValue(section, [...fields.filter(field => field.fieldId !== fieldId), { fieldId, value: [...new Set([...existing, ...ids])] }], { shouldDirty: true, shouldValidate: true });
}

export function productFieldMediaIds(form: UseFormReturn<ProductDraft>, target: string): string[] {
  const [section, fieldId] = target.split('.');
  if (section !== 'attributes' && section !== 'compliance') return [];
  const value = form.getValues(section).find(field => field.fieldId === fieldId)?.value;
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
}

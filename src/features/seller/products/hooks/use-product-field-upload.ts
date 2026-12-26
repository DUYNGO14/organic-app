import { useFormContext } from 'react-hook-form';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import type { ResolvedProductField } from '@/features/seller/products/utils/product-fields';
import { productUploadRules } from '@/features/seller/products/utils/product-upload-picker';
import { productFieldMediaIds } from '@/features/seller/products/utils/product-upload-form';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';

export function useProductFieldUpload(row: ResolvedProductField) {
  const { uploads, config } = useProductEditor(), form = useFormContext<ProductDraft>();
  if (!uploads) throw new Error('Product upload context is required');
  const target = `${row.field.section === 'COMPLIANCE' ? 'compliance' : 'attributes'}.${row.fieldId}`;
  const jobs = uploads.snapshot.jobs.filter(job => job.target === target && job.status !== 'ready');
  const rules = productUploadRules(config.maxFileBytes, row);
  return { jobs, max: rules.max, privateFile: rules.privateFile, error: uploads.errors[target],
    picking: uploads.snapshot.picking === target, pick: () => uploads.pick(row),
    retry: (key: string) => uploads.queue.retry(key), cancel: (key: string) => uploads.queue.remove(key),
    remove: (id: string) => {
      if (uploads.queue.removeMedia(target, id)) return;
      const [section, fieldId] = target.split('.') as ['attributes' | 'compliance', string];
      form.setValue(section, [...form.getValues(section).filter(field => field.fieldId !== fieldId), { fieldId, value: productFieldMediaIds(form, target).filter(value => value !== id) }], { shouldDirty: true, shouldValidate: true });
    } };
}

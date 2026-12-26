import { useEffect, useState, useSyncExternalStore } from 'react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { getMediaUploadErrorMessage, resolveMediaUrl } from "@/features/media";
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import type { SellerProduct, SellerProductConfig, SellerProductFormSchema } from '@/features/seller/products/schemas/seller-product.schema';
import type { ResolvedProductField } from '@/features/seller/products/utils/product-fields';
import { ProductUploadQueue } from '@/features/seller/products/utils/product-upload-queue';
import { commitProductUploads, productFieldMediaIds } from '@/features/seller/products/utils/product-upload-form';
import { pendingProductUploads } from '@/features/seller/products/types/product-upload.types';
import { pickProductUploadAssets, productUploadRules } from '@/features/seller/products/utils/product-upload-picker';
import { uploadProductMedia } from '@/features/seller/products/api/product-media.api';
import Toast from 'react-native-toast-message';
import { identifyProductUpload } from '@/features/seller/products/utils/product-upload-identity';

async function pickProductFiles(form: UseFormReturn<ProductDraft>, queue: ProductUploadQueue, config: SellerProductConfig, ownerId: string | undefined, errorFor: (target: string, error: string) => void, row?: ResolvedProductField) {
  const target = row ? `${row.field.section === 'COMPLIANCE' ? 'compliance' : 'attributes'}.${row.fieldId}` : 'mediaIds';
  if (!ownerId) { errorFor(target, 'Không xác định được shop để tải tệp.'); return; }
  const selectedCategory = form.getValues('categoryId'), rules = productUploadRules(config.maxFileBytes, row), max = row ? rules.max : config.maxImages;
  const existing = () => target === 'mediaIds' ? form.getValues('mediaIds').length : productFieldMediaIds(form, target).length;
  const remaining = queue.remaining(target, max, existing());
  if (!remaining) return;
  const token = queue.beginPick(target);
  if (!token) return;
  errorFor(target, '');
  try {
    const started = Date.now();
    const result = await pickProductUploadAssets(remaining, config.maxFileBytes, row);
    if (__DEV__) console.debug('[product-media] picker', { milliseconds: Date.now() - started });
    if (!queue.isPicking(token) || row && form.getValues('categoryId') !== selectedCategory) return;
    errorFor(target, result.error);
    const added = queue.add(target, result.assets, max, existing(), selectedCategory, rules.privateFile);
    if (added?.duplicates) Toast.show({ type: 'info', text1: `Đã bỏ qua ${added.duplicates} ${row?.field.dataType === 'FILE' ? 'tệp' : 'ảnh'} trùng`, text2: 'Tệp này đã có trong danh sách.' });
  } catch (error) { if (queue.isPicking(token)) errorFor(target, getMediaUploadErrorMessage(error, 'Không chọn được tệp.')); }
  finally { queue.endPick(token); }
}

export function useProductUploads(form: UseFormReturn<ProductDraft>, config: SellerProductConfig, schema?: SellerProductFormSchema, product?: SellerProduct, ownerId?: string) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [queue] = useState(() => new ProductUploadQueue({ upload: uploadProductMedia, identify: identifyProductUpload,
    duplicate: job => Toast.show({ type: 'info', text1: `Đã bỏ qua ${job.asset.mimeType?.startsWith('image/') ? 'ảnh' : 'tệp'} trùng`, text2: 'Tệp này đã có trong danh sách.' }),
    commit: (...args) => commitProductUploads(form, ...args), errorMessage: error => getMediaUploadErrorMessage(error, 'Không tải được tệp. Hãy thử lại.') },
  form.getValues('mediaIds').map(id => ({ id, uri: resolveMediaUrl(product?.media.find(media => media.id === id)?.path) }))));
  const snapshot = useSyncExternalStore(queue.subscribe, queue.getSnapshot, queue.getSnapshot);
  const categoryId = useWatch({ control: form.control, name: 'categoryId' });
  useEffect(() => { queue.activate(); return () => queue.deactivate(); }, [queue]);
  useEffect(() => {
    queue.cancelWhere(job => job.target !== 'mediaIds' && (job.categoryId !== categoryId || !!schema && !schema.fields.some(row => `${row.field.section === 'COMPLIANCE' ? 'compliance' : 'attributes'}.${row.fieldId}` === job.target)), false);
  }, [queue, categoryId, schema]);
  const errorFor = (target: string, error: string) => setErrors(current => ({ ...current, [target]: error }));
  const pick = (row?: ResolvedProductField) => pickProductFiles(form, queue, config, ownerId, errorFor, row);
  return { queue, snapshot, errors, pick, pending: pendingProductUploads(snapshot), blocked: !!snapshot.picking || snapshot.jobs.some(job => job.status !== 'ready'),
    reset: (images: { id: string; uri?: string }[]) => { queue.reset(images); setErrors({}); } };
}
export type ProductUploads = ReturnType<typeof useProductUploads>;

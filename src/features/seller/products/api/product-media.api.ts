import api from '@/lib/axios';
import type { AxiosRequestConfig } from 'axios';
import { z } from 'zod';
import { mediaUploadApi } from '@/features/media';
const accessSchema = z.object({ success: z.literal(true), data: z.object({ authorized: z.literal(true), userId: z.string().min(1) }) });
export type ProductUploadAsset = { uri: string; fileName?: string | null; mimeType?: string | null; size?: number };
const sessionConfig: AxiosRequestConfig & { requireSession: true } = { requireSession: true };
export async function uploadProductMedia(asset: ProductUploadAsset, privateFile = false, signal?: AbortSignal) {
  const started = Date.now();
  const timing = (stage: string, milliseconds: number) => { if (typeof __DEV__ !== 'undefined' && __DEV__) console.info('[product-upload]', { stage, milliseconds, bytes: asset.size }); };
  const access = await api.post<unknown>('/seller/me/media-access', undefined, { ...sessionConfig, signal })
    .finally(() => timing('permission', Date.now() - started));
  const owner = accessSchema.parse(access.data).data;
  const purpose = privateFile ? 'document' : 'product', visibility = privateFile ? 'private' : 'public';
  const uploaded = await mediaUploadApi.upload(asset, { purpose, visibility, owner: { uploadedBy: owner.userId, uploadedByType: 'seller' }, signal, onTiming: timing });
  if (uploaded.purpose !== purpose || uploaded.visibility !== visibility || uploaded.status !== 'ready') throw new Error('Tệp tải lên không hợp lệ. Vui lòng chọn lại.');
  return uploaded;
}

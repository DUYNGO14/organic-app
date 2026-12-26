import { resolveMediaUrl } from "@/features/media";
import type { ProductUploads } from '@/features/seller/products/hooks/use-product-uploads';

export type ProductImageDraft = { id: string; uri?: string };
export function useProductImages(uploads: ProductUploads) {
  const jobs = uploads.snapshot.jobs.filter(job => job.target === 'mediaIds');
  const images: ProductImageDraft[] = jobs.flatMap(job => job.status === 'ready' && job.mediaId ? [{ id: job.mediaId, uri: job.asset.uri || undefined }] : []);
  return { images, jobs, error: uploads.errors.mediaIds, picking: uploads.snapshot.picking === 'mediaIds',
    pickImage: () => uploads.pick(), remove: (key: string) => uploads.queue.remove(key), retry: (key: string) => uploads.queue.retry(key),
    move: (key: string, offset: number) => uploads.queue.move(key, offset),
    initializeImages: (ids: string[], media: { id: string; path?: string }[]) => uploads.reset(ids.map(id => ({ id, uri: resolveMediaUrl(media.find(item => item.id === id)?.path) }))) };
}

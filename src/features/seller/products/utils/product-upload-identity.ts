import * as FileSystem from 'expo-file-system/legacy';
import { Image } from 'expo-image';
import { newProductId } from '@/features/seller/products/utils/product-draft';
import type { ProductUploadAsset } from '@/features/seller/products/types/product-upload.types';

async function localFingerprint(uri: string) {
  const info = await FileSystem.getInfoAsync(uri, { md5: true });
  if (!info.exists || info.isDirectory || !info.md5) throw new Error('Không kiểm tra được ảnh đã chọn. Hãy chọn lại ảnh.');
  return `md5:${info.md5.toLowerCase()}`;
}

export async function identifyProductUpload(asset: ProductUploadAsset, signal?: AbortSignal): Promise<ProductUploadAsset> {
  if (signal?.aborted) throw new Error('Đã hủy kiểm tra ảnh.');
  if (asset.fingerprint) return asset;
  if (!/^https?:\/\//i.test(asset.uri)) return { ...asset, fingerprint: await localFingerprint(asset.uri) };
  const cached = await Image.getCachePathAsync(asset.uri).catch(() => null);
  if (cached) {
    try { return { ...asset, fingerprint: await localFingerprint(cached.startsWith('file:') ? cached : `file://${cached}`) }; }
    catch { /* The cache entry may have been evicted; check the original image. */ }
  }
  if (signal?.aborted) throw new Error('Đã hủy kiểm tra ảnh.');
  if (!FileSystem.cacheDirectory) throw new Error('Không kiểm tra được ảnh hiện có.');
  const path = `${FileSystem.cacheDirectory}adigo-image-check-${newProductId()}`;
  const download = FileSystem.createDownloadResumable(asset.uri, path);
  const cancel = () => { void download.cancelAsync().catch(() => {}); };
  const timeout = setTimeout(cancel, 15000);
  signal?.addEventListener('abort', cancel, { once: true });
  try {
    const result = await download.downloadAsync();
    if (!result || signal?.aborted) throw new Error('Đã hủy kiểm tra ảnh.');
    return { ...asset, fingerprint: await localFingerprint(result.uri) };
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', cancel);
    await FileSystem.deleteAsync(path, { idempotent: true }).catch(() => {});
  }
}


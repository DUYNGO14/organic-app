import type { ProductUploadAsset } from '@/features/seller/products/types/product-upload.types';

export function sameProductUpload(left: ProductUploadAsset, right: ProductUploadAsset) {
  if (left.assetId && right.assetId && left.assetId === right.assetId) return true;
  if (left.fingerprint && right.fingerprint) return left.fingerprint === right.fingerprint;
  return !!left.uri && left.uri === right.uri;
}

export function uniqueProductUploads(assets: ProductUploadAsset[], existing: ProductUploadAsset[]) {
  const unique: ProductUploadAsset[] = [];
  let duplicates = 0;
  for (const asset of assets) {
    if ([...existing, ...unique].some(other => sameProductUpload(asset, other))) duplicates++;
    else unique.push(asset);
  }
  return { assets: unique, duplicates };
}

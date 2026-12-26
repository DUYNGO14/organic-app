import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import type { ResolvedProductField } from '@/features/seller/products/utils/product-fields';
import type { ProductUploadAsset } from '@/features/seller/products/types/product-upload.types';

export function productUploadRules(maxBytes: number, row?: ResolvedProductField) {
  const rules = row?.field.validation ?? {};
  return { max: Number(rules.maxItems ?? 9), maxBytes: Math.min(Number(rules.maxFileSize ?? maxBytes), maxBytes),
    allowed: row ? Array.isArray(rules.allowedMimeTypes) ? rules.allowedMimeTypes.filter((type): type is string => typeof type === 'string') : [] : ['image/jpeg', 'image/png', 'image/webp'],
    privateFile: row?.field.section === 'COMPLIANCE' || row?.field.dataType === 'FILE' };
}

export async function pickProductUploadAssets(limit: number, maxBytes: number, row?: ResolvedProductField) {
  const rules = productUploadRules(maxBytes, row);
  const result = row?.field.dataType === 'FILE'
    ? await DocumentPicker.getDocumentAsync({ multiple: true, copyToCacheDirectory: true })
    : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: limit, orderedSelection: true, quality: 0.9 });
  const assets: ProductUploadAsset[] = [], errors: string[] = [];
  if (result.canceled) return { assets, error: '' };
  for (const selected of result.assets.slice(0, limit)) {
    const image = selected as ImagePicker.ImagePickerAsset, document = selected as DocumentPicker.DocumentPickerAsset;
    const asset = { uri: selected.uri, fileName: image.fileName ?? document.name, mimeType: selected.mimeType, size: image.fileSize ?? document.size, assetId: image.assetId };
    const label = asset.fileName || 'Tệp đã chọn';
    if (asset.size != null && asset.size > rules.maxBytes) errors.push(`${label}: vượt quá dung lượng cho phép.`);
    else if (rules.allowed.length && !rules.allowed.some(type => type === (asset.mimeType ?? 'image/jpeg') || type.endsWith('/*') && asset.mimeType?.startsWith(type.slice(0, -1)))) errors.push(`${label}: định dạng không phù hợp.`);
    else if (!row && image.width > 0 && image.height > 0 && (image.width < 600 || image.height < 600)) errors.push(`${label}: ảnh cần tối thiểu 600×600 px.`);
    else assets.push(asset);
  }
  return { assets, error: errors.join('\n') };
}

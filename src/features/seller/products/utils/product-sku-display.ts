import type { ProductAxis, ProductSku } from '@/features/seller/products/schemas/product-draft.schema';

export function skuChoices(axes: ProductAxis[], sku: ProductSku) {
  return axes.map(axis => ({
    id: axis.id, name: axis.name,
    label: axis.options.find(option => sku.optionIds.includes(option.id))?.label || 'Chưa đặt tên',
  }));
}
export function skuDisplayName(axes: ProductAxis[], sku: ProductSku) {
  return skuChoices(axes, sku).map(choice => choice.label).join(' / ') || 'Mặc định';
}

export function skuImageSelection(images: { id: string; uri?: string }[], imageId?: string) {
  const index = imageId ? images.findIndex(image => image.id === imageId) : -1;
  if (imageId && index < 0) return { uri: undefined, label: 'Ảnh không còn trong thư viện', shared: false };
  return {
    uri: images[index < 0 ? 0 : index]?.uri,
    label: index < 0 ? 'Dùng ảnh chung' : `Ảnh sản phẩm ${index + 1}${index === 0 ? ' · Ảnh bìa' : ''}`,
    shared: index < 0,
  };
}

import type { ProductAxis, ProductSku } from '@/features/seller/products/schemas/product-draft.schema';
import { newProductId, normalizedLabel } from '@/features/seller/products/utils/product-draft';
export function newVariantAxis(): ProductAxis { return { id: newProductId(), name: '', options: [] }; }
export function removesSkuData(previous: ProductSku[], next: ProductSku[], inventory: { skuId: string }[] = []) {
  return previous.some(sku => !next.some(row => row.id === sku.id) &&
    (sku.price != null || sku.initialStock != null || !!sku.sellerSku || !!sku.imageId || !!sku.shippingOverride || !sku.active || inventory.some(row => row.skuId === sku.id)));
}
export function addVariantOption(axis: ProductAxis, label: string): ProductAxis {
  const trimmed = label.trim();
  if (!trimmed) throw new Error('Nhập tên phân loại trước khi thêm.');
  if (axis.options.some(o => normalizedLabel(o.label) === normalizedLabel(trimmed))) throw new Error('Phân loại này đã có trong nhóm.');
  return { ...axis, options: [...axis.options, { id: newProductId(), label: trimmed }] };
}
export function validateVariantDraft(axes: ProductAxis[], maxAxes: number, maxSkus: number): string | undefined {
  if (!axes.length || axes.length > maxAxes) return `Chọn từ 1 đến ${maxAxes} nhóm phân loại.`;
  const names = new Set<string>(); let count = 1;
  for (const axis of axes) {
    const name = normalizedLabel(axis.name);
    if (!name || names.has(name)) return 'Tên nhóm không được trống hoặc trùng.';
    if (axis.name.trim().length > 80) return 'Tên nhóm tối đa 80 ký tự.';
    names.add(name);
    if (!axis.options.length) return `Thêm ít nhất một lựa chọn cho nhóm “${axis.name}”.`;
    const labels = axis.options.map(o => normalizedLabel(o.label));
    if (labels.some(label => !label) || new Set(labels).size !== labels.length) return 'Tên lựa chọn không được trống hoặc trùng trong cùng nhóm.';
    if (axis.options.some(option => option.label.trim().length > 50)) return 'Tên lựa chọn tối đa 50 ký tự.';
    count *= axis.options.length;
    if (count > maxSkus) return `Các nhóm đang tạo ra ${count} SKU, vượt giới hạn ${maxSkus}.`;
  }
}

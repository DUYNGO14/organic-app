import { type ProductDraft, type ProductSku, type ProductAxis, productDraftSchema } from "@/features/seller/products/schemas/product-draft.schema";
import type { SellerProduct } from '@/features/seller/products/schemas/seller-product.schema';
export const newProductId = () => `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
export const skuKey = (ids: string[]) => [...ids].sort().join('|');
export const normalizedLabel = (s: string) => s.normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi-VN');
export function newProductDraft(categoryId?: string): ProductDraft {
  return { name: '', description: '', categoryId, mediaIds: [], attributes: [], compliance: [], variantAxes: [],
    skus: [{ id: newProductId(), optionIds: [], active: true }], shipping: { logisticsMode: 'DEFAULT', weightUnit: 'kg', codEnabled: true } };
}
export function draftFromProduct(product: SellerProduct): ProductDraft {
  const revision = product.workingRevision;
  const shipping = { ...revision.shipping };
  if (shipping.weight == null && typeof shipping.weightGrams === 'number') { shipping.weight = shipping.weightGrams; shipping.weightUnit = 'g'; }
  const skus = revision.skus.map(sku => {
    const override = sku.shippingOverride;
    return override?.weight == null && typeof override?.weightGrams === 'number' ? { ...sku, shippingOverride: { ...override, weight: override.weightGrams, weightUnit: 'g' } } : sku;
  });
  return productDraftSchema.parse({ ...revision, skus, shipping: { ...shipping, codEnabled: shipping.codEnabled ?? false } });
}
export function draftPayload(draft: ProductDraft, inventory: { skuId: string }[] = []) {
  const body = productDraftSchema.parse(draft);
  body.name = body.name.trim();
  body.attributes = body.attributes.filter(v => v.value !== undefined && v.value !== '');
  body.compliance = body.compliance.filter(v => v.value !== undefined && v.value !== '');
  body.skus = body.skus.map(sku => {
    if (inventory.some(row => row.skuId === sku.id)) delete sku.initialStock;
    return sku;
  });
  return body;
}
export function reconcileSkus(axes: ProductAxis[], previous: ProductSku[], max: number): ProductSku[] {
  let rows: string[][] = [[]];
  for (const axis of axes) {
    if (!axis.options.length) return [];
    if (rows.length * axis.options.length > max) throw new Error(`Tối đa ${max} SKU. Hãy giảm số lựa chọn.`);
    rows = rows.flatMap(row => axis.options.map(o => [...row, o.id]));
  }
  const old = new Map(previous.map(sku => [skuKey(sku.optionIds), sku]));
  return rows.map(optionIds => old.get(skuKey(optionIds)) ?? { id: newProductId(), optionIds, active: true });
}

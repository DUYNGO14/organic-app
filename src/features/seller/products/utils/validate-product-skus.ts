import type { ProductDraft, ProductIssue } from '@/features/seller/products/schemas/product-draft.schema';
import type { SellerProductConfig } from '@/features/seller/products/schemas/seller-product.schema';
import { normalizedLabel, reconcileSkus, skuKey } from '@/features/seller/products/utils/product-draft';
import { validateProductShipping } from '@/features/seller/products/utils/validate-product-shipping';
export function validateProductSkus(d: ProductDraft, config: SellerProductConfig, strict: boolean, inventory: { skuId: string }[]): ProductIssue[] {
  const errors: ProductIssue[] = [], names = new Set<string>(), codes = new Set<string>(), combinations = new Set<string>();
  const add = (fieldPath: string, message: string) => errors.push({ fieldPath, code: 'INVALID_VALUE', message });
  if (d.variantAxes.length > config.maxAxes) add('variantAxes', 'Vượt giới hạn phân loại.');
  d.variantAxes.forEach((axis, i) => {
    const name = normalizedLabel(axis.name), options = new Set<string>();
    if (!name || names.has(name)) add(`variantAxes.${i}.name`, 'Tên phân loại không được trống hoặc trùng.');
    names.add(name);
    if (!axis.options.length) add(`variantAxes.${i}.options`, 'Thêm ít nhất một lựa chọn.');
    axis.options.forEach((option, j) => { const label = normalizedLabel(option.label); if (!label || options.has(label)) add(`variantAxes.${i}.options.${j}.label`, 'Lựa chọn không được trống hoặc trùng.'); options.add(label); });
  });
  let expected: string[] = [];
  try { expected = reconcileSkus(d.variantAxes, [], config.maxSkus).map(sku => skuKey(sku.optionIds)); } catch { add('skus', `Tối đa ${config.maxSkus} SKU.`); }
  if (!expected.length || expected.length !== d.skus.length) add('skus', 'Số SKU không khớp với phân loại.');
  d.skus.forEach((sku, i) => {
    const prefix = `skus.${i}`;
    if ((strict && sku.price == null) || (sku.price != null && (!Number.isSafeInteger(sku.price) || sku.price <= 0 || sku.price > 1e12))) add(`${prefix}.price`, 'Giá là số nguyên từ 1 đến 1.000.000.000.000 ₫.');
    const discount = sku.discountPercent;
    if (discount != null && (!Number.isFinite(discount) || discount < 0 || discount > 99.99 || Math.round(discount * 100) / 100 !== discount)) add(`${prefix}.discountPercent`, 'Giảm giá từ 0 đến 99,99%, tối đa hai số lẻ.');
    if (strict && !inventory.some(row => row.skuId === sku.id) && sku.initialStock == null) add(`${prefix}.initialStock`, 'Nhập tồn ban đầu (có thể bằng 0).');
    if (sku.initialStock != null && (!Number.isSafeInteger(sku.initialStock) || sku.initialStock < 0 || sku.initialStock > 1e9)) add(`${prefix}.initialStock`, 'Tồn ban đầu là số nguyên từ 0 đến 1.000.000.000.');
    const code = normalizedLabel(sku.sellerSku ?? ''), key = skuKey(sku.optionIds);
    if (code && codes.has(code)) add(`${prefix}.sellerSku`, 'Mã SKU bị trùng.');
    codes.add(code);
    if (combinations.has(key) || !expected.includes(key)) add(`${prefix}.optionIds`, 'Tổ hợp phân loại không hợp lệ.');
    combinations.add(key);
    if (sku.shippingOverride) errors.push(...validateProductShipping(sku.shippingOverride, strict, `${prefix}.shippingOverride`, true));
  });
  if (strict && !d.skus.some(sku => sku.active)) add('skus', 'Cần ít nhất một SKU được bật.');
  return errors;
}

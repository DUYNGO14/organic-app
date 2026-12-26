import type { ProductDraft, ProductIssue } from '@/features/seller/products/schemas/product-draft.schema';
import type { SellerProductConfig, SellerProductFormSchema } from '@/features/seller/products/schemas/seller-product.schema';
import { descriptionText } from '@/features/seller/products/utils/product-html';
import { productFieldError } from '@/features/seller/products/utils/validate-product-field';
import { validateProductSkus } from '@/features/seller/products/utils/validate-product-skus';
import { validateProductShipping } from '@/features/seller/products/utils/validate-product-shipping';
export function validateProductDraft(d: ProductDraft, schema: SellerProductFormSchema, config: SellerProductConfig, strict: boolean, inventory: { skuId: string }[] = [], pending: Record<string, number> = {}) {
  const errors: ProductIssue[] = [];
  const add = (fieldPath: string, message: string) => errors.push({ fieldPath, message, code: 'INVALID_VALUE' });
  if (d.name.length > config.maxNameLength || (strict && !d.name.trim())) add('name', `Nhập tên sản phẩm tối đa ${config.maxNameLength} ký tự.`);
  if (strict && !descriptionText(d.description).trim()) add('description', 'Nhập mô tả sản phẩm.');
  if (d.description.length > 50000) add('description', 'Mô tả sản phẩm tối đa 50.000 ký tự.');
  if (strict && (!d.categoryId || (schema.categoryId && d.categoryId !== schema.categoryId))) add('categoryId', 'Chọn danh mục sản phẩm hợp lệ.');
  if (!schema.canCreateProduct || !(schema.hasInputFields ?? schema.fields.length > 0)) add('categoryId', 'Danh mục chưa có cấu hình nhập liệu hợp lệ.');
  if (d.mediaIds.length + (pending.mediaIds ?? 0) > config.maxImages || (strict && !d.mediaIds.length && !pending.mediaIds)) add('mediaIds', `Chọn từ 1 đến ${config.maxImages} ảnh sản phẩm.`);
  for (const row of schema.fields) {
    const section = row.field.section === 'COMPLIANCE' ? 'compliance' : 'attributes';
    const value = d[section].find(item => item.fieldId === row.fieldId)?.value;
    const error = productFieldError(value, row, strict, pending[`${section}.${row.fieldId}`]);
    if (error) add(`${section}.${row.fieldId}`, error);
  }
  return [...errors, ...validateProductSkus(d, config, strict, inventory), ...validateProductShipping(d.shipping, strict)];
}

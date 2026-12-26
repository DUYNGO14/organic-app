import type { ProductShipping, ProductIssue } from '@/features/seller/products/schemas/product-draft.schema';
export function validateProductShipping(s: ProductShipping, strict: boolean, path = 'shipping', override = false): ProductIssue[] {
  const errors: ProductIssue[] = [];
  const add = (key: string, message: string) => errors.push({ fieldPath: `${path}.${key}`, code: 'INVALID_VALUE', message });
  if (s.logisticsMode === 'CUSTOM' && !s.serviceIds?.length) add('serviceIds', 'Chọn ít nhất một dịch vụ vận chuyển.');
  if (strict && !override && s.weight == null) add('weight', 'Nhập cân nặng kiện hàng.');
  if (s.weight != null) {
    const min = s.weightUnit === 'kg' ? 0.000001 : 0.001, max = s.weightUnit === 'kg' ? 1e6 : 1e9;
    if (!['g', 'kg'].includes(s.weightUnit ?? '')) add('weightUnit', 'Chọn đơn vị g hoặc kg.');
    if (!Number.isFinite(s.weight) || s.weight < min || s.weight > max) add('weight', 'Cân nặng không hợp lệ.');
  }
  const dimensions = ['lengthCm', 'widthCm', 'heightCm'] as const;
  const present = dimensions.some(k => s[k] != null);
  for (const key of dimensions) {
    const n = s[key];
    if (strict && present && n == null) add(key, 'Nhập đủ ba kích thước kiện hàng.');
    if (n != null && (!Number.isFinite(n) || n < 0.001 || n > 100000)) add(key, 'Kích thước phải từ 0,001 đến 100.000 cm.');
  }
  return errors;
}

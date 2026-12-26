import type { ProductIssue } from '@/features/seller/products/schemas/product-draft.schema';
export const productSteps = ['Thông tin cơ bản', 'Thuộc tính sản phẩm', 'Thông tin bán hàng', 'Thông tin tuân thủ', 'Vận chuyển'] as const;
export function productStepForPath(path: string): number {
  const root = path.split('.')[0];
  if (root === 'attributes') return 1;
  if (root === 'skus' || root === 'variantAxes' || root === 'sales') return 2;
  if (root === 'compliance') return 3;
  if (root === 'shipping') return 4;
  return 0;
}
export function productStepIssues(issues: ProductIssue[], step: number, includePrevious = false) {
  return issues.filter(issue => includePrevious ? productStepForPath(issue.fieldPath) <= step : productStepForPath(issue.fieldPath) === step);
}

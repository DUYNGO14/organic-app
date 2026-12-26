import type { SellerProductRow } from '@/features/seller/products/schemas/seller-product.schema';

export function uniqueSellerProducts(pages: { items: SellerProductRow[] }[]) {
  const products = new Map<string, SellerProductRow>();
  for (const page of pages) for (const product of page.items) if (!products.has(product.id)) products.set(product.id, product);
  return [...products.values()];
}

export function sellerProductPrice(product: Pick<SellerProductRow, 'priceMin' | 'priceMax'>) {
  const money = (price: number) => `${price.toLocaleString('vi-VN')} đ`;
  if (product.priceMin == null) return 'Chưa nhập giá';
  return product.priceMax != null && product.priceMax > product.priceMin
    ? `${money(product.priceMin)} – ${money(product.priceMax)}` : money(product.priceMin);
}

export function sellerProductBadge(product: Pick<SellerProductRow, 'moderationStatus' | 'saleStatus'>) {
  if (product.saleStatus === 'SUSPENDED') return { label: 'Đình chỉ bán', className: 'bg-danger-container text-danger' };
  if (product.moderationStatus === 'PENDING') return { label: 'Chờ duyệt', className: 'bg-warning-container text-warning' };
  if (product.moderationStatus === 'REJECTED') return { label: 'Cần sửa', className: 'bg-danger-container text-danger' };
  if (product.moderationStatus === 'DRAFT') return { label: 'Bản nháp', className: 'bg-surface-container text-muted' };
  if (product.saleStatus === 'ACTIVE') return { label: 'Đang bán', className: 'bg-primary-container text-on-primary-container' };
  if (product.saleStatus === 'PAUSED') return { label: 'Tạm ẩn', className: 'bg-surface-container text-muted' };
  return { label: 'Đã duyệt', className: 'bg-primary-container text-on-primary-container' };
}

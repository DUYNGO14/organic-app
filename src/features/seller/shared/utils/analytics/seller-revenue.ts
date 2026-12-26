import { type SellerPeriod } from "@/features/seller/shared/utils/analytics/seller-period";
import { type SellerOrder } from "@/types/seller-order";
import { orderMerchandise } from "@/utils/pricing/seller-order-totals";
import { SELLER_DAY } from "@/utils/seller/seller-day";

export type SellerRevenuePoint = { key: string; label: string; from: number; to: number; value: number; orderCount: number };
const within = (value: string | undefined, range: SellerPeriod) => !!value && Date.parse(value) >= range.from && Date.parse(value) < range.to;
export function sellerRevenue(orders: SellerOrder[], range: SellerPeriod, hourly = false) {
  const completed = orders.filter(order => within(order.completedAt, range));
  const revenue = completed.reduce((total, order) => total + orderMerchandise(order), 0);
  const refunds = orders.filter(order => within(order.refundedAt, range)).reduce((total, order) => total + (order.refundAmount ?? 0), 0);
  const step = hourly ? 3600000 : SELLER_DAY;
  const points: SellerRevenuePoint[] = [];
  for (let from = range.from; from < range.to; from += step) {
    const to = Math.min(from + step, range.to), cohort = completed.filter(order => within(order.completedAt, { from, to, label: '' }));
    const label = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', ...(hourly ? { hour: '2-digit', hour12: false } as const : { day: '2-digit', month: '2-digit' } as const) }).format(from);
    points.push({ key: String(from), label, from, to, value: cohort.reduce((total, order) => total + orderMerchandise(order), 0), orderCount: cohort.length });
  }
  const products = new Map<string, { id: string; name: string; quantity: number; revenue: number }>();
  for (const order of completed) for (const item of order.items) {
    const current = products.get(item.id) ?? { id: item.id, name: item.name, quantity: 0, revenue: 0 };
    const subtotal = order.items.reduce((total, row) => total + row.quantity * row.unitPrice, 0);
    current.quantity += item.quantity; current.revenue += item.quantity * item.unitPrice / Math.max(1, subtotal) * orderMerchandise(order);
    products.set(item.id, current);
  }
  return { revenue, refunds, count: completed.length, average: completed.length ? Math.round(revenue / completed.length) : 0,
    points, orders: completed, products: [...products.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5) };
}
export function revenueChange(current: number, previous: number) {
  return previous > 0 ? `${current >= previous ? '+' : ''}${((current - previous) / previous * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%` : '—';
}

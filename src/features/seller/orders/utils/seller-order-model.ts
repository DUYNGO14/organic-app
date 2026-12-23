import { sellerOrderLabels, type SellerOrder, type SellerOrderAction, type SellerOrderFilter } from '../seller-order.types';

export const sellerMoney = (value: number) => `${value.toLocaleString('vi-VN')} ₫`;
export const sellerDate = (value: string | number, time = false) => new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric',
  ...(time ? { hour: '2-digit', minute: '2-digit' } as const : {}),
}).format(new Date(value));
export const orderMerchandise = (order: SellerOrder) => Math.max(0, order.items.reduce((total, item) => total + item.unitPrice * item.quantity, 0) - order.discount);
export const orderTotal = (order: SellerOrder) => orderMerchandise(order) + order.shippingFee;
export function matchesOrderFilter(order: SellerOrder, filter: SellerOrderFilter) {
  if (filter === 'all') return true;
  if (filter === 'waiting') return order.status === 'preparing' || order.status === 'ready';
  if (filter === 'aftercare') return ['cancelled', 'returning', 'refunded'].includes(order.status);
  return order.status === filter;
}
const normalized = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
export function selectSellerOrders(orders: SellerOrder[], filter: SellerOrderFilter = 'all', search = '', from?: number, to?: number) {
  const text = normalized(search);
  return orders.filter(order => matchesOrderFilter(order, filter) && normalized(`${order.id} ${order.customer}`).includes(text))
    .filter(order => from == null || to == null || !!order.completedAt && Date.parse(order.completedAt) >= from && Date.parse(order.completedAt) < to)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}
export function transitionSellerOrder(order: SellerOrder, action: SellerOrderAction, reason = '', now = new Date()): SellerOrder {
  const status = action === 'confirm' && order.status === 'pending' ? 'preparing'
    : action === 'ready' && order.status === 'preparing' ? 'ready'
      : action === 'cancel' && ['pending', 'preparing'].includes(order.status) && reason.trim() ? 'cancelled' : undefined;
  if (!status) return order;
  return { ...order, status, history: [...order.history, { label: `${sellerOrderLabels[status]}${status === 'cancelled' ? ` · ${reason.trim()}` : ''}`, at: now.toISOString() }] };
}

import type { SellerOrder, SellerOrderItem, SellerOrderStatus } from '../seller-order.types';
import { sellerOrderLabels } from '../seller-order.types';
import { SELLER_DAY, sellerDayStart } from '../../analytics/utils/seller-period';
import { orderMerchandise } from '../utils/seller-order-model';

const products: Omit<SellerOrderItem, 'quantity'>[] = [
  { id: 'demo-chicken', name: 'Gà thả vườn hữu cơ', variant: 'Gà mái · Nguyên con', unitPrice: 298500, image: 'chicken' },
  { id: 'demo-kale', name: 'Cải kale thủy canh', variant: 'Gói 300 g', unitPrice: 38000, image: 'kale' },
  { id: 'demo-strawberry', name: 'Dâu tây Đà Lạt', variant: 'Hộp 500 g', unitPrice: 125000, image: 'strawberry' },
];
function demoOrder(day: number, index: number, today: number, now: number): SellerOrder {
  const status: SellerOrderStatus = day === 0 ? ['pending', 'preparing', 'ready', 'shipping', 'completed', 'cancelled', 'returning', 'refunded'][index] as SellerOrderStatus
    : day % 11 === 0 && index === 0 ? 'cancelled' : 'completed';
  const at = Math.min(now - (index + 1) * 60000, today - day * SELLER_DAY + (8 + index) * 3600000);
  const item = products[(day + index) % products.length];
  const order: SellerOrder = {
    id: `AD-M${String(day * 8 + index + 1).padStart(5, '0')}`, customer: ['Khách Minh Anh', 'Khách Hoàng Nam', 'Khách Thu Hà'][index % 3],
    address: 'Địa chỉ giao hàng minh họa · Việt Nam', status, createdAt: new Date(at - 2 * 3600000).toISOString(),
    items: [{ ...item, quantity: 1 + (day + index) % 3 }], discount: (day + index) % 4 === 0 ? 10000 : 0,
    shippingFee: 25000, payment: index % 2 ? 'COD' : 'Đã thanh toán',
    history: [{ label: 'Đã đặt đơn hàng', at: new Date(at - 2 * 3600000).toISOString() }],
  };
  if (['completed', 'returning', 'refunded'].includes(status)) order.completedAt = new Date(at).toISOString();
  if (status === 'refunded') { order.refundedAt = new Date(at + 30000).toISOString(); order.refundAmount = orderMerchandise(order); }
  order.history.push({ label: sellerOrderLabels[status], at: new Date(at).toISOString() });
  return order;
}
export function createSellerDemoOrders(now = new Date()) {
  const stamp = now.getTime(), today = sellerDayStart(stamp);
  return Array.from({ length: 100 }, (_, day) => Array.from({ length: day === 0 ? 8 : 3 }, (_, index) => demoOrder(day, index, today, stamp))).flat();
}

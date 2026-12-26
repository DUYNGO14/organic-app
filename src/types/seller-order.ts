export type SellerOrderStatus = 'pending' | 'preparing' | 'ready' | 'shipping' | 'completed' | 'cancelled' | 'returning' | 'refunded';
export type SellerOrderFilter = 'all' | 'pending' | 'waiting' | 'shipping' | 'completed' | 'aftercare';
export type SellerOrderAction = 'confirm' | 'ready' | 'cancel';
export type SellerOrderItem = { id: string; name: string; variant: string; quantity: number; unitPrice: number; image: 'chicken' | 'kale' | 'strawberry' };
export type SellerOrder = {
  id: string; customer: string; address: string; createdAt: string; status: SellerOrderStatus;
  items: SellerOrderItem[]; discount: number; shippingFee: number; payment: 'COD' | 'Đã thanh toán';
  completedAt?: string; refundedAt?: string; refundAmount?: number;
  history: { label: string; at: string }[];
};
export const sellerOrderLabels: Record<SellerOrderStatus, string> = {
  pending: 'Chờ xác nhận', preparing: 'Đang chuẩn bị', ready: 'Sẵn sàng giao', shipping: 'Đang giao',
  completed: 'Hoàn tất', cancelled: 'Đã hủy', returning: 'Yêu cầu trả hàng', refunded: 'Đã hoàn tiền',
};
export const sellerOrderFilters: { key: SellerOrderFilter; label: string }[] = [
  { key: 'all', label: 'Tất cả' }, { key: 'pending', label: 'Cần xử lý' }, { key: 'waiting', label: 'Chờ giao' },
  { key: 'shipping', label: 'Đang giao' }, { key: 'completed', label: 'Hoàn tất' }, { key: 'aftercare', label: 'Hủy/Trả hàng' },
];

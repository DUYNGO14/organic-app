import type { ShippingService, ShippingTemplate } from '@/features/seller/logistics/schemas/shipping.schema';
import type { Warehouse } from '@/features/seller/logistics/schemas/warehouse.schema';
import { isWarehouseAvailable } from '@/features/seller/logistics/utils/logistics-display';

export const formatVnd = (value: number) => `${value.toLocaleString('vi-VN')} đ`;
export function shippingAvailability(warehouse: Warehouse, service: ShippingService) {
  if (!isWarehouseAvailable(warehouse)) return 'Kho cần hoạt động và không bị đình chỉ.';
  if (!warehouse.purposes.includes('DISPATCH')) return 'Kho chưa có mục đích lấy hàng.';
  if (service.status && service.status !== 'ACTIVE') return 'Dịch vụ không còn hoạt động.';
  if (service.code === 'SCHEDULED') return 'Dịch vụ giao theo lịch chưa được hỗ trợ.';
  if (!service.policy || !['FREE', 'FIXED'].includes(service.policy.rate.type)) return 'Chưa có chính sách vận chuyển khả dụng.';
  if (service.policy.rate.type === 'FIXED' && (service.policy.rate.amount == null || service.policy.rate.amount < 0)) return 'Dịch vụ chưa có mức phí hợp lệ.';
  return undefined;
}
export function shippingPolicyLines(service: ShippingService) {
  const policy = service.policy;
  if (!policy) return [];
  const limits = policy.limits;
  return [
    policy.rate.type === 'FREE' ? 'Miễn phí' : policy.rate.type === 'FIXED' && policy.rate.amount != null ? `${formatVnd(policy.rate.amount)} / kiện` : 'Chưa có giá khả dụng',
    `Dự kiến sau khi chuẩn bị: ${policy.estimatedDelivery.minMinutes}–${policy.estimatedDelivery.maxMinutes} phút`,
    `COD: ${policy.codSupported ? 'Có hỗ trợ' : 'Không hỗ trợ'}`,
    `Trọng lượng: ${limits.minWeightGrams ?? 0}–${limits.maxWeightGrams ?? 'không giới hạn'} g`,
    `Kích thước tối đa (D × R × C): ${limits.maxLengthCm ?? '—'} × ${limits.maxWidthCm ?? '—'} × ${limits.maxHeightCm ?? '—'} cm`,
    ...(limits.maxTotalDimensionsCm != null ? [`Tổng ba chiều tối đa: ${limits.maxTotalDimensionsCm} cm`] : []),
  ];
}
export function hasRemainingMethod(template: ShippingTemplate | undefined, kind: 'pickup' | 'service', serviceId?: string) {
  return (kind !== 'pickup' && template?.pickup?.enabled === true) ||
    (template?.services.some(row => row.enabled && (kind !== 'service' || row.serviceId !== serviceId)) ?? false);
}
export function formatEstimateTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Chưa có thời gian dự kiến' : date.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
}

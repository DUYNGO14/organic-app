import type { Warehouse, WarehousePurpose, WorkingHour } from '@/features/seller/logistics/schemas/warehouse.schema';

export const purposeLabels: Record<WarehousePurpose, string> = {
  DISPATCH: 'Lấy hàng', RETURN: 'Trả hàng', CUSTOMER_PICKUP: 'Nhận tại kho',
};
export const weekDays = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
export const dayOrder = [1, 2, 3, 4, 5, 6, 0];
export const isWarehouseAvailable = (row: Warehouse) => row.sellerStatus === 'ACTIVE' && row.adminStatus === 'NORMAL';
export const warehouseStatus = (row: Warehouse) => row.adminStatus === 'SUSPENDED' ? 'Bị đình chỉ' : row.sellerStatus === 'ACTIVE' ? 'Đang hoạt động' : 'Đã tạm ngừng';
export const addressLabel = (row: Warehouse['address']) => [row.addressLine, row.wardName, row.provinceName].filter(Boolean).join(', ');
export const normalizeSearch = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
export function filterWarehouses(rows: Warehouse[], search: string, purpose: string, status: string) {
  const query = normalizeSearch(search);
  return rows.filter(row => (!purpose || row.purposes.includes(purpose as WarehousePurpose)) &&
    (!status || (status === 'SUSPENDED' ? row.adminStatus === status : row.sellerStatus === status && row.adminStatus === 'NORMAL')) &&
    normalizeSearch(`${row.name} ${addressLabel(row.address)} ${row.contact.name} ${row.contact.phone}`).includes(query));
}
export function copyWorkingDay(hours: WorkingHour[], from: number, targets: number[]) {
  const source = hours.filter(row => row.day === from);
  return [...hours.filter(row => !targets.includes(row.day)), ...targets.flatMap(day => source.map(row => ({ ...row, day })))];
}
export function timeToDate(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  return new Date(2000, 0, 1, hours, minutes);
}
export const dateToTime = (value: Date) => `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;

import { ZodError } from 'zod';
import { getApiErrorCode } from '@/lib/api-error';
import { getSellerErrorMessage } from '@/features/seller/shared/utils/seller-errors';
import { isAxiosError } from 'axios';

export function logisticsErrorCode(error: unknown) {
  const code = getApiErrorCode(error);
  if (code) return code;
  if (!isAxiosError(error)) return undefined;
  const body = error.response?.data;
  return typeof body?.errorCode === 'string' ? body.errorCode : typeof body?.code === 'string' ? body.code : undefined;
}
export function logisticsFieldErrors(error: unknown): { fieldPath: string; message: string }[] {
  if (!isAxiosError(error)) return [];
  const body = error.response?.data;
  const rows: unknown = body?.error?.details?.errors ?? body?.details?.errors;
  if (!Array.isArray(rows)) return [];
  return rows.filter((row): row is { fieldPath: string; message: string } =>
    !!row && typeof row.fieldPath === 'string' && typeof row.message === 'string');
}

const messages: Record<string, string> = {
  WAREHOUSE_NOT_FOUND: 'Kho không còn tồn tại hoặc bạn không có quyền truy cập. Hãy tải lại danh sách.',
  INVALID_WAREHOUSE_ADDRESS: 'Địa chỉ không còn thuộc danh mục hiện hành. Tải lại danh mục và chọn tỉnh/xã.',
  INVALID_WAREHOUSE_PHONE: 'Số điện thoại liên hệ không hợp lệ.',
  WAREHOUSE_PIN_REQUIRED: 'Máy chủ yêu cầu ghim bản đồ. App chưa hỗ trợ ghim; hãy cập nhật kho trên web.',
  SHIPPING_POLICY_REQUIRED: 'Dịch vụ chưa có chính sách vận chuyển hợp lệ.',
  SHIPPING_POLICY_UNAVAILABLE: 'Chính sách vận chuyển không còn khả dụng. Hãy tải lại.',
  TEMPLATE_VERSION_CONFLICT: 'Cấu hình vừa thay đổi ở nơi khác. Hãy tải lại rồi thử lại.',
  SHIPPING_POLICY_VERSION_CONFLICT: 'Chính sách vừa thay đổi. Hãy tải lại trước khi tiếp tục.',
  ACTIVE_DISPATCH_WAREHOUSE_REQUIRED: 'Cần một kho lấy hàng đang hoạt động.',
  WAREHOUSE_UNAVAILABLE: 'Kho hiện không khả dụng. Kiểm tra trạng thái và lịch làm việc.',
};
export function logisticsError(error: unknown) {
  if (error instanceof ZodError) return 'Phản hồi từ máy chủ không hợp lệ. Vui lòng thử tải lại.';
  return messages[logisticsErrorCode(error) ?? ''] ?? getSellerErrorMessage(error, 'Không thể thực hiện thao tác. Vui lòng thử lại.');
}
export function shouldRetryLogistics(failureCount: number, error: unknown) {
  if (error instanceof ZodError || failureCount >= 1) return false;
  return !isAxiosError(error) || !error.response || error.response.status >= 500;
}

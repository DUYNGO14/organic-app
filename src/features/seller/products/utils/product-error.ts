import { isAxiosError } from 'axios';
import { productIssueSchema } from '@/features/seller/products/schemas/product-draft.schema';
export function productError(error: unknown) {
  const body: unknown = isAxiosError(error) ? error.response?.data : undefined;
  const record = (v: unknown): Record<string, unknown> => v && typeof v === 'object' ? v as Record<string, unknown> : {};
  const root = record(body), nested = record(root.error), details = record(nested.details ?? root.details);
  const parsed = productIssueSchema.array().safeParse(details.errors ?? nested.errors ?? root.errors);
  const code = String(nested.errorCode ?? nested.code ?? root.errorCode ?? root.code ?? '');
  const messages: Record<string, string> = {
    ACTIVE_DISPATCH_WAREHOUSE_REQUIRED: 'Bản nháp được giữ lại. Hãy cấu hình kho lấy hàng hoạt động và lịch làm việc trước khi gửi duyệt.',
    LOGISTICS_CONFIGURATION_INVALID: 'Cấu hình vận chuyển đã thay đổi. Vui lòng tải lại dịch vụ và kiểm tra kiện hàng/COD.',
    VERSION_CONFLICT: 'Sản phẩm đã được cập nhật ở nơi khác. Hãy tải phiên bản mới để đối chiếu trước khi lưu tiếp.',
    SCHEMA_CHANGED: 'Biểu mẫu danh mục đã thay đổi. Hãy tải lại biểu mẫu và kiểm tra các trường.',
    SELLER_NOT_ACTIVE: 'Shop chưa hoạt động. Vui lòng kiểm tra trạng thái seller.',
    SELLER_ACCESS_DENIED: 'Tài khoản không có quyền thực hiện thao tác này.',
  };
  const message = messages[code] ?? nested.message ?? root.message ?? (error instanceof Error ? error.message : 'Không thể lưu sản phẩm. Vui lòng thử lại.');
  return { code, message: typeof message === 'string' ? message : 'Không thể lưu sản phẩm.', issues: parsed.success ? parsed.data : [] };
}

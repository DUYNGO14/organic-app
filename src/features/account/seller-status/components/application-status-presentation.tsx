import type { LucideIcon } from "lucide-react-native";
import {
  CircleCheck, CircleX, ClipboardList, Clock3, RotateCcw, Send, TriangleAlert,
} from "lucide-react-native";
import type { SellerApplicationStatus } from "../../seller-registration/schemas/seller-onboarding.schema";

type StatusPresentation = { label: string; description: string; icon: LucideIcon; tone: string; color: string };
export const statusPresentation: Record<SellerApplicationStatus, StatusPresentation> = {
  DRAFT: { label: "Bản nháp", description: "Hồ sơ đang được lưu để bạn tiếp tục hoàn thiện.", icon: ClipboardList, tone: "bg-surface-container", color: "text-muted" },
  SUBMITTED: { label: "Đã gửi hồ sơ", description: "Hồ sơ đã được gửi lên ADIGO.", icon: Send, tone: "bg-primary-container", color: "text-primary" },
  UNDER_REVIEW: { label: "Đang xét duyệt", description: "Hồ sơ đang được kiểm tra.", icon: Clock3, tone: "bg-warning-container", color: "text-warning" },
  CHANGES_REQUIRED: { label: "Yêu cầu bổ sung thông tin", description: "Hệ thống ghi nhận các mục cần chỉnh sửa để tiếp tục xét duyệt.", icon: TriangleAlert, tone: "bg-warning-container", color: "text-warning" },
  APPROVED: { label: "Đã duyệt", description: "Hồ sơ đã được phê duyệt.", icon: CircleCheck, tone: "bg-primary-container", color: "text-primary" },
  REJECTED: { label: "Đã từ chối", description: "Hồ sơ chưa đáp ứng yêu cầu xét duyệt.", icon: CircleX, tone: "bg-danger-container", color: "text-danger" },
  CANCELLED: { label: "Đã hủy", description: "Hồ sơ đã được hủy.", icon: CircleX, tone: "bg-surface-container", color: "text-muted" },
};
const actionLabels: Record<string, string> = {
  CREATE: "Tạo hồ sơ", SUBMIT: "Gửi hồ sơ", CANCEL: "Hủy hồ sơ", REOPEN: "Mở lại hồ sơ",
  SAVE_SHOP: "Lưu tên gian hàng", SAVE_LEGAL: "Lưu thông tin pháp lý",
  SAVE_CONTACT: "Lưu liên hệ", SAVE_DOCUMENTS: "Lưu giấy tờ", MEDIA_UPLOAD: "Tải giấy tờ",
  APPROVE: "Duyệt hồ sơ", REJECT: "Từ chối hồ sơ", REQUEST_CHANGES: "Yêu cầu bổ sung",
  START_REVIEW: "Tiếp nhận xét duyệt", PROFILE_UPDATE: "Tạo hồ sơ cập nhật",
};
export const timelineActionLabels = actionLabels;
export const sellerStatusIcon = RotateCcw;

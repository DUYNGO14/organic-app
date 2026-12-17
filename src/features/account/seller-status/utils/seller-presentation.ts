import { format, isValid, parseISO } from "date-fns";
import type { SellerOnboardingStatus } from "../schemas/seller-status.schema";

export const applicationLabels: Record<string, string> = {
  DRAFT: "Bản nháp", SUBMITTED: "Đã gửi xét duyệt", UNDER_REVIEW: "Đang xét duyệt",
  CHANGES_REQUIRED: "Cần bổ sung", APPROVED: "Đã duyệt", REJECTED: "Đã từ chối",
  CANCELLED: "Đã hủy",
};
export function sellerDate(value?: string | null, time = false) {
  const date = value ? parseISO(value) : null;
  return date && isValid(date) ? format(date, time ? "dd/MM/yyyy HH:mm" : "dd/MM/yyyy") : "Chưa có";
}
export function hasSellerHistory(status: SellerOnboardingStatus) {
  return Boolean(status.hasSeller || status.seller || status.application);
}
export function canResumeApplication(status: SellerOnboardingStatus | undefined, id: string) {
  return status?.application?.id === id &&
    ["DRAFT", "CHANGES_REQUIRED"].includes(status.application.status) &&
    ["CONTINUE_APPLICATION", "UPDATE_APPLICATION"].includes(status.nextAction);
}

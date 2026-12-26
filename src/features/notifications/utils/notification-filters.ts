import type { AppNotification } from "@/features/notifications/store/notifications.store";

export const notificationFilters = [
  { id: "all", label: "Tất cả" }, { id: "promo", label: "Khuyến mãi" }, { id: "orders", label: "Đơn hàng" },
  { id: "farm", label: "Cập nhật gian hàng" }, { id: "voucher", label: "Ví & Ưu đãi" }, { id: "unread", label: "Chưa đọc" },
] as const;
export type NotificationFilter = typeof notificationFilters[number]["id"];

export function filterNotifications(items: readonly AppNotification[], filter: NotificationFilter, readIds: readonly string[]) {
  return items.filter((item) => filter === "all" || (filter === "unread" ? !readIds.includes(item.id)
    : filter === "promo" ? ["shopping", "promotion"].includes(item.kind)
      : filter === "farm" ? ["farm", "traceability"].includes(item.kind) : item.kind === filter));
}

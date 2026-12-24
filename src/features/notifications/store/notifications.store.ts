import { secureStorage } from "@/utils/secure-store";
import { mmkvStorage } from "@/utils/mmkv";
import { Platform } from "react-native";
import type { Href } from "expo-router";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type NotificationKind = "shopping" | "traceability" | "orders" | "promotion" | "farm" | "voucher";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  href: Href;
  thumbnail?: string;
  timeLabel?: string;
};

export const notifications: readonly AppNotification[] = [
  {
    id: "welcome-deliveries", kind: "orders", title: "Đơn mua & lịch giao hàng của bạn",
    body: "Xem trạng thái đơn mua, thông tin giao hàng và đánh giá sau khi nhận sản phẩm.", href: "/(tabs)/orders", timeLabel: "ADIGO",
    thumbnail: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=150&q=80",
  },
  {
    id: "welcome-sale", kind: "promotion", title: "Flash Sale: khám phá ưu đãi hôm nay",
    body: "Xem các sản phẩm đang tham gia Flash Sale và điều kiện ưu đãi trước khi mua.",
    href: { pathname: "/products", params: { collection: "flash-sale" } }, timeLabel: "ADIGO",
  },
  {
    id: "welcome-shop", kind: "farm", title: "Ghé thăm Nông Trại Xanh Đà Lạt",
    body: "Khám phá gian hàng, sản phẩm theo mùa và những đánh giá từ người mua.",
    href: { pathname: "/shop/[shopId]", params: { shopId: "dalat" } }, timeLabel: "ADIGO",
  },
  {
    id: "welcome-wallet", kind: "voucher", title: "Ví Voucher & Ưu đãi ADIGO",
    body: "Xem các mã đã nhận và điều kiện sử dụng trong ví. Ghé kho voucher để tìm thêm ưu đãi phù hợp.", href: "/voucher-wallet", timeLabel: "ADIGO",
  },
  {
    id: "welcome-catalog",
    kind: "shopping",
    title: "Khám phá nông sản theo mùa",
    body: "Xem danh mục, lọc theo mùa vụ và chọn sản phẩm cho bữa ăn hôm nay.",
    href: "/(tabs)/categories",
  },
  {
    id: "welcome-traceability",
    kind: "traceability",
    title: "Tìm hiểu nguồn gốc sản phẩm",
    body: "Quét mã QR trên bao bì để xem thông tin sản phẩm và nguồn gốc.",
    href: "/scan-qr",
  },
  {
    id: "welcome-orders",
    kind: "orders",
    title: "Theo dõi đơn hàng của bạn",
    body: "Mở mục Đơn hàng để xem trạng thái giao hàng và đánh giá sau khi nhận.",
    href: "/(tabs)/orders",
  },
];

type NotificationState = {
  readIds: string[];
  markRead: (id: string) => void;
  markAllRead: () => void;
};

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set) => ({
      readIds: [],
      markRead: (id) =>
        set((state) => state.readIds.includes(id) ? state : { readIds: [...state.readIds, id] }),
      markAllRead: () => set(({ readIds }) => ({
        readIds: [...new Set([...readIds, ...notifications.map(({ id }) => id)])],
      })),
    }),
    {
      name: "organic-notification-read-ids",
      storage: createJSONStorage(() => Platform.OS === "web" ? mmkvStorage : secureStorage),
      partialize: ({ readIds }) => ({ readIds }),
      merge: (persisted, current) => {
        const savedIds = (persisted as Partial<NotificationState> | undefined)?.readIds;
        return {
          ...current,
          readIds: [...new Set([...(Array.isArray(savedIds) ? savedIds : []), ...current.readIds])],
        };
      },
    },
  ),
);

export function selectUnreadNotificationCount({ readIds }: NotificationState) {
  return notifications.filter(({ id }) => !readIds.includes(id)).length;
}

import type { Href } from "expo-router";

export type NotificationKind = "shopping" | "traceability" | "orders" | "promotion" | "farm" | "voucher";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  href: Href;
  thumbnail?: string;
  timeLabel?: string;
};

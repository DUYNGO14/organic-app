import { useState } from "react";
import { router } from "expo-router";
import { notifications, useNotificationStore, type AppNotification } from "@/features/notifications/store/notifications.store";
import { filterNotifications, type NotificationFilter } from "@/features/notifications/utils/notification-filters";

export function useNotificationFeed() {
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const readIds = useNotificationStore((state) => state.readIds);
  const markRead = useNotificationStore((state) => state.markRead);
  const markAllRead = useNotificationStore((state) => state.markAllRead);
  function open(item: AppNotification) { markRead(item.id); router.navigate(item.href); }
  return { filter, setFilter, readIds, markAllRead, open, unread: notifications.filter((item) => !readIds.includes(item.id)).length,
    items: filterNotifications(notifications, filter, readIds) };
}

import { notifications } from "@/fixtures/notifications/notifications.data";
import { mmkvStorage } from "@/utils/mmkv";
import { secureStorage } from "@/utils/secure-store";
import { Platform } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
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
export { notifications } from "@/fixtures/notifications/notifications.data";
export type { AppNotification } from "@/types/notification";

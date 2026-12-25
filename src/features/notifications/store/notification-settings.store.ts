import { secureStorage } from "@/utils/secure-store";
import { mmkvStorage } from "@/utils/mmkv";
import { Platform } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type NotificationSettingKey = "pushEnabled" | "orders" | "payments" | "chat" | "promotions" | "shopUpdates";

type NotificationSettingsState = {
  pushEnabled: boolean;
  orders: boolean;
  payments: boolean;
  chat: boolean;
  promotions: boolean;
  shopUpdates: boolean;
  setPreference: (key: NotificationSettingKey, enabled: boolean) => void;
};

export const useNotificationSettingsStore = create<NotificationSettingsState>()(persist(
  (set) => ({
    pushEnabled: true,
    orders: true,
    payments: true,
    chat: true,
    promotions: false,
    shopUpdates: true,
    setPreference: (key, enabled) => set({ [key]: enabled }),
  }),
  {
    name: "adigo-notification-preferences",
    storage: createJSONStorage(() => Platform.OS === "web" ? mmkvStorage : secureStorage),
    partialize: ({ setPreference: _setPreference, ...preferences }) => preferences,
  },
));

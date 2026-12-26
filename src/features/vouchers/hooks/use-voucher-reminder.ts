import Constants from "expo-constants";
import { localizeContent } from "@/localization/content";
import { useFocusEffect } from "expo-router";
import * as Notifications from "expo-notifications";
import { useCallback, useRef, useState } from "react";
import { AppState, Platform } from "react-native";
import Toast from "react-native-toast-message";
import {
  cancelVoucherReminder,
  canShowReminders,
  getPendingVoucherReminders,
  getVoucherReminderPermission,
  requestVoucherReminderPermission,
  scheduleVoucherReminder,
} from "@/features/vouchers/services/voucher-reminder.service";

type Permission = Awaited<ReturnType<typeof getVoucherReminderPermission>>;

function getErrorMessage(cause: unknown) {
  const message = cause instanceof Error ? cause.message : "";
  if (Platform.OS === "android" && message.includes("ExpoNotificationChannelManager")) {
    return Constants.appOwnership === "expo"
      ? "Expo Go trên Android không tạo được kênh thông báo. Hãy thử trên bản development hoặc preview mới."
      : "Bản app này không tạo được kênh thông báo Android. Hãy cài bản development hoặc preview mới.";
  }
  return message || "Không thể đặt lời nhắc. Hãy thử lại.";
}

export function useVoucherReminder() {
  const supported = Platform.OS === "android" || Platform.OS === "ios";
  const [permission, setPermission] = useState<Permission | null>(null);
  const [scheduled, setScheduled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busyRef = useRef(false);

  const refresh = useCallback(async () => {
    if (!supported) return;
    try {
      const [currentPermission, requests] = await Promise.all([
        getVoucherReminderPermission(), getPendingVoucherReminders(),
      ]);
      setPermission(currentPermission);
      setScheduled(requests.length > 0);
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }, [supported]);

  useFocusEffect(useCallback(() => {
    if (!supported) return;
    void refresh();
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    const received = Notifications.addNotificationReceivedListener(() => {
      void refresh();
    });
    return () => {
      appState.remove();
      received.remove();
    };
  }, [refresh, supported]));

  async function run(action: () => Promise<unknown>) {
    if (busyRef.current || !supported) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      await action();
      await refresh();
    } catch (cause) {
      const message = getErrorMessage(cause);
      setError(message);
      Toast.show({ type: "error", text1: localizeContent("uiText.couldNotUpdateTheReminder", "Không thể cập nhật lời nhắc"), text2: localizeContent(message) });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function start() {
    await run(async () => {
      let currentPermission = await getVoucherReminderPermission();
      if (!canShowReminders(currentPermission) && currentPermission.canAskAgain) {
        currentPermission = await requestVoucherReminderPermission();
      }
      setPermission(currentPermission);
      if (!canShowReminders(currentPermission)) {
        throw new Error("Thông báo đang tắt. Hãy bật quyền trong Cài đặt thiết bị.");
      }
      await scheduleVoucherReminder();
    });
  }

  async function cancel() {
    await run(cancelVoucherReminder);
  }

  return { supported, permission, scheduled, busy, error, start, cancel, refresh };
}

import { requestSignIn } from "@/features/auth/public";
import { isVoucherSaleReminder } from "@/features/vouchers/services/voucher-reminder.service";
import { router, useRootNavigationState } from "expo-router";
import * as Notifications from "expo-notifications";
import { useCallback, useEffect, useRef } from "react";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export function VoucherReminderResponseListener() {
  const navigationKey = useRootNavigationState()?.key;
  const pending = useRef<Notifications.NotificationResponse | null>(null);
  const handled = useRef(new Set<string>());

  const handle = useCallback((response: Notifications.NotificationResponse) => {
    const data = response.notification.request.content.data;
    if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER || !isVoucherSaleReminder(data)) return;
    const key = `${response.notification.request.identifier}:${response.actionIdentifier}`;
    if (handled.current.has(key)) return;
    pending.current = response;
    if (!navigationKey) return;
    handled.current.add(key);
    pending.current = null;
    requestSignIn(() => router.navigate("/voucher-collection"));
    void Notifications.clearLastNotificationResponseAsync().catch(() => {});
  }, [navigationKey]);

  useEffect(() => {
    let active = true;
    const subscription = Notifications.addNotificationResponseReceivedListener(handle);
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (active && response) handle(response);
    }).catch(() => {});
    return () => {
      active = false;
      subscription.remove();
    };
  }, [handle]);

  useEffect(() => {
    if (navigationKey && pending.current) handle(pending.current);
  }, [handle, navigationKey]);

  return null;
}

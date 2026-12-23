import * as Notifications from "expo-notifications";
import { localizeContent } from "@/localization/content";
import { AndroidImportance, IosAuthorizationStatus } from "expo-notifications";
import { Platform } from "react-native";

const VOUCHER_SALE_ID = "adigo-demo-sale";
export const SALE_REMINDER_TYPE = "SALE_REMINDER";
export const SALE_REMINDER_DELAY_SECONDS = 30;
const CHANNEL_ID = "adigo-sale-reminders";

export function isVoucherSaleReminder(data?: Record<string, unknown>) {
  return data?.type === SALE_REMINDER_TYPE && data.saleId === VOUCHER_SALE_ID;
}

export function canShowReminders(permission: Awaited<ReturnType<typeof getVoucherReminderPermission>>) {
  return permission.granted ||
    permission.ios?.status === IosAuthorizationStatus.PROVISIONAL ||
    permission.ios?.status === IosAuthorizationStatus.EPHEMERAL;
}

export async function ensureVoucherReminderChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: localizeContent("uiText.adigoDealReminder", "Nhắc giờ săn sale Adigo"),
    description: localizeContent("uiText.adigoFlashSaleReminder", "Lời nhắc chương trình Flash Sale Adigo"),
    importance: AndroidImportance.DEFAULT,
  });
}

export async function getVoucherReminderPermission() {
  return Notifications.getPermissionsAsync();
}

export async function requestVoucherReminderPermission() {
  await ensureVoucherReminderChannel();
  return Notifications.requestPermissionsAsync();
}

export async function getPendingVoucherReminders() {
  const requests = await Notifications.getAllScheduledNotificationsAsync();
  return requests.filter((request) => isVoucherSaleReminder(request.content.data));
}

export async function cancelVoucherReminder() {
  const requests = await getPendingVoucherReminders();
  await Promise.all(requests.map((request) => Notifications.cancelScheduledNotificationAsync(request.identifier)));
}

export async function scheduleVoucherReminder() {
  const permission = await getVoucherReminderPermission();
  if (!canShowReminders(permission)) throw new Error("Hãy bật thông báo trước khi đặt lời nhắc.");
  await ensureVoucherReminderChannel();
  await cancelVoucherReminder();
  return Notifications.scheduleNotificationAsync({
    content: {
      title: localizeContent("uiText.adigoTimeToGrabVouchers", "Adigo: Đến giờ săn mã!"),
      body: localizeContent("uiText.theVoucherCenterIsWaitingTapToSeeAdigoOffers", "Kho Voucher đang chờ bạn. Chạm để xem các ưu đãi Adigo."),
      data: { type: SALE_REMINDER_TYPE, saleId: VOUCHER_SALE_ID },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: SALE_REMINDER_DELAY_SECONDS,
      repeats: false,
      channelId: CHANNEL_ID,
    },
  });
}

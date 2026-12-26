import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { useAppColors } from "@/hooks/use-app-colors";
import { SALE_REMINDER_DELAY_SECONDS } from "@/features/vouchers/services/voucher-reminder.service";
import { BellRing } from "lucide-react-native";
import { Linking, Pressable, Text, View } from "react-native";

export function VoucherSaleReminderCard({ scheduled, busy, supported, canOpenSettings, error, onToggle }: {
  scheduled: boolean;
  busy: boolean;
  supported: boolean;
  canOpenSettings: boolean;
  error: string | null;
  onToggle: () => void;
}) {
  useTranslation();
  const colors = useAppColors();
  return (
    <View className="gap-2 rounded-lg border border-card-border bg-surface-soft p-3">
      <View className="min-h-14 flex-row items-center gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-full bg-primary-container">
          <BellRing color={colors.onPrimaryContainer} size={19} />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="font-vietnam text-body-emphasis text-ink">{localizeContent("uiText.getEarlyDealAlerts", "Nhận thông báo săn mã sớm")}</Text>
          <Text className="font-vietnam text-body-sm text-muted">{scheduled ? localizeContent("uiText.reminderSetTurnItOffToCancel", "Đã đặt lời nhắc. Tắt để hủy.") : `${localizeContent("uiText.tapToGetAReminderIn", "Bấm để được nhắc sau")} ${SALE_REMINDER_DELAY_SECONDS} ${localizeContent("uiText.seconds", "giây.")}`}</Text>
        </View>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel={`${localizeContent("uiText.getADealReminderIn", "Nhận thông báo săn mã sau")} ${SALE_REMINDER_DELAY_SECONDS} ${localizeContent("uiText.seconds2", "giây")}`}
          accessibilityState={{ checked: scheduled, disabled: busy || !supported || canOpenSettings }}
          className={`h-8 w-14 justify-center rounded-full px-1 ${scheduled ? "bg-primary" : "bg-surface-container-high"} ${busy || !supported || canOpenSettings ? "opacity-50" : ""}`}
          hitSlop={8}
          disabled={busy || !supported || canOpenSettings}
          onPress={onToggle}
        >
          <View className={`h-6 w-6 rounded-full bg-on-photo ${scheduled ? "self-end" : "self-start"}`} />
        </Pressable>
      </View>
      {error ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{localizeContent(error)}</Text> : null}
      {canOpenSettings ? (
        <Pressable accessibilityRole="button" className="min-h-11 justify-center self-start px-1" onPress={() => void Linking.openSettings()}>
          <Text className="font-vietnam text-label-md text-primary">{localizeContent("uiText.openNotificationSettings", "Mở Cài đặt thông báo")}</Text>
        </Pressable>
      ) : null}
      {!supported ? <Text className="font-vietnam text-body-sm text-muted">{localizeContent("uiText.availableOnAndroidAndIosOnly", "Chỉ hỗ trợ Android và iOS.")}</Text> : null}
    </View>
  );
}

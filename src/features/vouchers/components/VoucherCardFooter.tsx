import { cn } from "@/lib/cn";
import { localizeContent } from "@/localization/content";
import { type DemoVoucher } from "@/types/voucher";
import { formatVoucherDate } from "@/utils/promotions/format-voucher-date";
import { getVoucherStatus } from "@/utils/promotions/voucher-status";
import { Pressable, Text, View } from "react-native";

type Props = {
  voucher: DemoVoucher;
  now: number;
  onDetails: () => void;
  action: { label: string; onPress?: () => void; outlined: boolean };
};

export function VoucherCardFooter({ voucher, now, onDetails, action }: Props) {
  const status = getVoucherStatus(voucher, now);
  const expired = status === "expired";
  const hoursLeft = Math.max(1, Math.ceil((voucher.expiresAt - now) / 3_600_000));
  const expiringSoon = status === "active" && hoursLeft <= 24;
  const dateLabel = status === "upcoming"
    ? `${localizeContent("uiText.availableToSave", "Mở lưu:")} ${formatVoucherDate(voucher.startsAt)}`
    : expired ? localizeContent("uiText.expired2", "Đã hết hạn")
      : expiringSoon ? `${localizeContent("uiText.remaining", "Còn")} ${hoursLeft} ${localizeContent("uiText.hours", "giờ")}`
        : `${localizeContent("uiText.expires", "HSD:")} ${formatVoucherDate(voucher.expiresAt, true)}`;

  return (
    <View className="gap-2">
      <Text className={cn("font-vietnam text-sm", expiringSoon ? "text-warning" : "text-muted")}>
        {dateLabel}
      </Text>
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Pressable accessibilityRole="button" className="min-h-10 justify-center active:opacity-70" onPress={onDetails}>
          <Text className="font-vietnam text-label-sm text-primary">{localizeContent("Điều kiện ›")}</Text>
        </Pressable>
        {action.onPress && !expired ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`${localizeContent(action.label)}: ${localizeContent(voucher.title)}`}
            className={cn("min-h-10 min-w-20 items-center justify-center rounded px-2 py-2",
              action.outlined ? "border border-primary bg-surface" : "bg-primary active:bg-primary/85")}
            onPress={action.onPress}>
            <Text className={cn("text-center font-vietnam text-label-sm", action.outlined ? "text-primary" : "text-on-primary")}>
              {localizeContent(action.label)}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {typeof voucher.claimedPercent === "number" && !expired ? (
        <View className="flex-row items-center gap-2">
          <Text className="shrink-0 font-vietnam text-label-sm text-muted">{`${localizeContent("Đã lưu")} ${voucher.claimedPercent}%`}</Text>
          <View className="h-1 min-w-8 flex-1 overflow-hidden rounded-full bg-surface-container-high">
            <View className="h-full rounded-full bg-secondary" style={{ width: `${voucher.claimedPercent}%` }} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

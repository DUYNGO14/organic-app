import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { useAppColors } from "@/hooks/use-app-colors";
import { cn } from "@/lib/cn";
import { BadgePercent, BellRing, Leaf, Truck } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import {
  formatVoucherDate,
  getVoucherStatus,
  type DemoVoucher,
} from "../api/fixtures/voucher.data";

type Props = {
  voucher: DemoVoucher;
  collected: boolean;
  actionLabel: string;
  onAction?: () => void;
  onReminder?: () => void;
  reminderScheduled?: boolean;
  onDetails: () => void;
  now: number;
};

export function VoucherCard({
  voucher,
  collected,
  actionLabel,
  onAction,
  onReminder,
  reminderScheduled,
  onDetails,
  now,
}: Props) {
  useTranslation();
  const colors = useAppColors();
  const status = getVoucherStatus(voucher, now);
  const upcoming = status === "upcoming";
  const expired = status === "expired";
  const shipping = voucher.category === "shipping";
  const olive = voucher.id === "organic-welcome";
  const Icon = upcoming
    ? BellRing
    : shipping
      ? Truck
      : voucher.category === "exclusive"
        ? Leaf
        : BadgePercent;
  const ticketColor = upcoming
    ? colors.isDark
      ? colors.onVoucherLime
      : colors.primary
    : shipping
      ? colors.onSecondaryContainer
      : olive
        ? colors.onSecondary
        : colors.onPrimary;
  const ticketBackground = upcoming
    ? "bg-voucher-lime"
    : shipping
      ? "bg-secondary-container"
      : olive
        ? "bg-secondary"
        : "bg-primary";
  const ticketText = upcoming
    ? "text-on-voucher-lime"
    : shipping
      ? "text-on-secondary-container"
      : olive
        ? "text-on-secondary"
        : "text-on-primary";
  const iconBackground = upcoming
    ? "bg-on-photo/45"
    : shipping && !colors.isDark
      ? "bg-surface/85"
      : "bg-on-photo/20";
  const hoursLeft = Math.max(
    1,
    Math.ceil((voucher.expiresAt - now) / 3_600_000),
  );
  const expiringSoon = status === "active" && hoursLeft <= 24;
  const outlined =
    (collected && actionLabel === localizeContent("uiText.saved", "Đã lưu")) || (upcoming && reminderScheduled);
  const buttonLabel = upcoming
    ? reminderScheduled
      ? "Đã nhắc"
      : "Nhắc tôi"
    : actionLabel;
  const buttonAction = upcoming ? onReminder : onAction;

  return (
    <View
      className={cn(
        "min-h-28 flex-row overflow-hidden rounded-lg border border-card-border bg-surface",
        expired && "opacity-60",
      )}
    >
      <View
        className={cn(
          "relative w-24 items-center justify-center gap-2 px-1",
          ticketBackground,
        )}
      >
        <View
          className={cn(
            "h-11 w-11 items-center justify-center rounded-full",
            iconBackground,
          )}
        >
          <Icon color={ticketColor} size={25} strokeWidth={2.2} fill="none" />
        </View>
        <Text
          className={cn(
            "text-center uppercase font-vietnam text-xs",
            ticketText,
          )}
          numberOfLines={2}
        >
          {localizeContent(voucher.label)}
        </Text>
        <View className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-canvas" />
        <View className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full bg-canvas" />
      </View>
      <View className="min-w-0 flex-1 justify-between gap-2 p-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${localizeContent("uiText.viewTerms", "Xem điều kiện")} ${localizeContent(voucher.title)}`}
          className="min-w-0 flex-1 active:opacity-70"
          onPress={onDetails}
        >
          <Text
            className="font-vietnam text-body-emphasis text-ink"
            numberOfLines={2}
          >
            {localizeContent(voucher.title)}
          </Text>
          <Text
            className="font-vietnam text-body-sm text-muted"
            numberOfLines={2}
          >
            {localizeContent(voucher.summary)}
          </Text>
        </Pressable>
        <View className="min-h-10 flex-row items-end justify-between gap-1">
          <Pressable
            accessibilityRole="button"
            className="min-h-10 min-w-0 flex-1 justify-end active:opacity-70"
            onPress={onDetails}
          >
            <Text
              className={cn(
                "font-vietnam text-sm",
                expiringSoon ? "text-warning" : "text-muted",
              )}
              numberOfLines={1}
            >
              {upcoming
                ? `${localizeContent("uiText.availableToSave", "Mở lưu:")} ${formatVoucherDate(voucher.startsAt)}`
                : expired
                  ? localizeContent("uiText.expired2", "Đã hết hạn")
                  : expiringSoon
                    ? `${localizeContent("uiText.remaining", "Còn")} ${hoursLeft} ${localizeContent("uiText.hours", "giờ")}`
                    : `${localizeContent("uiText.expires", "HSD:")} ${formatVoucherDate(voucher.expiresAt)}`}
            </Text>
            <Text className="font-vietnam text-label-sm text-primary">{localizeContent("\n              Điều kiện ›\n            ")}</Text>
          </Pressable>
          {buttonAction && !expired ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${localizeContent(buttonLabel)}: ${localizeContent(voucher.title)}`}
              className={cn(
                "min-h-10 min-w-20 items-center justify-center rounded px-2",
                outlined || upcoming
                  ? "border border-primary bg-surface"
                  : "bg-primary active:bg-primary/85",
              )}
              onPress={buttonAction}
            >
              <Text
                className={cn(
                  "text-center font-vietnam text-label-sm",
                  outlined || upcoming ? "text-primary" : "text-on-primary",
                )}
              >
                {localizeContent(buttonLabel)}
              </Text>
            </Pressable>
          ) : null}
        </View>
        {voucher.claimedPercent && !expired ? (
          <View className="flex-row items-center gap-2">
            <Text className="font-vietnam text-label-sm text-muted">{localizeContent("\n              Đã lưu ")}{voucher.claimedPercent}%
            </Text>
            <View className="h-1 min-w-8 flex-1 overflow-hidden rounded-full bg-surface-container-high">
              <View
                className="h-full rounded-full bg-secondary"
                style={{ width: `${voucher.claimedPercent}%` }}
              />
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

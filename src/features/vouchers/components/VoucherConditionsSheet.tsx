import { PrimaryBtn } from "@/components/common";
import { AppSheet, SheetFooter, type AppSheetHandle } from "@/components/common/BottomSheet";
import { useVoucherStore } from "@/features/vouchers/store/voucher.store";
import { useAppColors } from "@/hooks/use-app-colors";
import { localizeContent } from "@/localization/content";
import { type DemoVoucher } from "@/types/voucher";
import { formatVoucherDate } from "@/utils/promotions/format-voucher-date";
import { getVoucherStatus } from "@/utils/promotions/voucher-status";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { CalendarDays, CreditCard, Info, ShoppingBasket, Tag } from "lucide-react-native";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

function ConditionRow({ icon: Icon, title, text }: { icon: typeof CalendarDays; title: string; text: string }) {
  useTranslation();
  const colors = useAppColors();
  return (
    <View className="flex-row gap-3 py-3">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-primary-container"><Icon color={colors.onPrimaryContainer} size={18} /></View>
      <View className="min-w-0 flex-1 gap-1">
        <Text className="font-vietnam text-body-emphasis text-ink">{localizeContent(title)}</Text>
        <Text className="font-vietnam text-body-md text-muted">{localizeContent(text)}</Text>
      </View>
    </View>
  );
}

export function VoucherConditionsSheet({ voucher, collected, now, onClose, onAction }: {
  voucher: DemoVoucher;
  collected: boolean;
  now: number;
  onClose: () => void;
  onAction: () => void;
}) {
  useTranslation();
  const sheetRef = useRef<AppSheetHandle>(null);
  const status = getVoucherStatus(voucher, now);
  const used = useVoucherStore((state) => state.usedIds.includes(voucher.id));
  const actionLabel = collected ? "Dùng ngay" : "Lưu vào ví";

  return (
    <AppSheet
      ref={sheetRef}
      header={{ title: localizeContent("uiText.termsAndConditions", "Điều kiện áp dụng"), actionLabel: localizeContent("uiText.closeTerms", "Đóng điều kiện") }}
      snapPoints={["85%"]}
      fullWindowOnIOS
      enableContentPanningGesture={false}
      onDismiss={onClose}
    >
      <BottomSheetScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}>
        <View className="mt-4 gap-1 rounded-lg border border-card-border bg-surface-container-low p-4">
          <Text className="font-vietnam text-label-md text-primary">{localizeContent(voucher.label)}</Text>
          <Text className="font-vietnam text-headline-sm text-ink">{localizeContent(voucher.title)}</Text>
          <Text className="font-vietnam text-body-md text-muted">{localizeContent(voucher.summary)}</Text>
          <Text selectable className="mt-2 self-start rounded bg-primary-container px-3 py-2 font-vietnam text-label-lg text-on-primary-container">{voucher.code}</Text>
        </View>
        <ConditionRow icon={CalendarDays} title={localizeContent("uiText.validityPeriod", "Thời gian hiệu lực")} text={`${localizeContent("uiText.from", "Từ")} ${formatVoucherDate(voucher.startsAt)} ${localizeContent("uiText.to", "đến")} ${formatVoucherDate(voucher.expiresAt)}.`} />
        <ConditionRow icon={Tag} title={localizeContent("uiText.offers", "Ưu đãi")} text={voucher.benefit} />
        <ConditionRow icon={ShoppingBasket} title={localizeContent("uiText.minimumOrder", "Đơn hàng tối thiểu")} text={voucher.minimumOrder} />
        <ConditionRow icon={ShoppingBasket} title={localizeContent("uiText.eligibleProducts", "Sản phẩm áp dụng")} text={voucher.products} />
        <ConditionRow icon={CreditCard} title={localizeContent("uiText.paymentMethod", "Phương thức thanh toán")} text={voucher.paymentMethods} />
        <ConditionRow icon={Info} title={localizeContent("uiText.otherNotes", "Lưu ý khác")} text={voucher.notes} />
        <Text className="mt-2 font-vietnam text-body-sm text-muted">{localizeContent("uiText.demoVoucherDataIsStoredOnThisDevice", "Dữ liệu voucher minh họa được lưu trên thiết bị này.")}</Text>
      </BottomSheetScrollView>
      <SheetFooter guardGesture>
        <PrimaryBtn title={used ? "Đã sử dụng" : status === "active" ? actionLabel : status === "upcoming" ? localizeContent("uiText.notYetAvailableToSave", "Chưa đến giờ lưu") : localizeContent("uiText.voucherExpired", "Voucher đã hết hạn")} fullWidth disabled={used || status !== "active"} onPress={() => { sheetRef.current?.dismiss(); onAction(); }} />
      </SheetFooter>
    </AppSheet>
  );
}

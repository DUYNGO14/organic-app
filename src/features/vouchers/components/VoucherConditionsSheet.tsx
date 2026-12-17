import { PrimaryBtn } from "@/components/common";
import { AppSheet, SheetFooter, type AppSheetHandle } from "@/components/common/BottomSheet";
import { useAppColors } from "@/hooks/use-app-colors";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { CalendarDays, CreditCard, Info, ShoppingBasket, Tag } from "lucide-react-native";
import { useRef } from "react";
import { Text, View } from "react-native";
import { formatVoucherDate, getVoucherStatus, type DemoVoucher } from "../api/fixtures/voucher.data";

function ConditionRow({ icon: Icon, title, text }: { icon: typeof CalendarDays; title: string; text: string }) {
  const colors = useAppColors();
  return (
    <View className="flex-row gap-3 py-3">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-primary-container"><Icon color={colors.onPrimaryContainer} size={18} /></View>
      <View className="min-w-0 flex-1 gap-1">
        <Text className="font-vietnam text-body-emphasis text-ink">{title}</Text>
        <Text className="font-vietnam text-body-md text-muted">{text}</Text>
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
  const sheetRef = useRef<AppSheetHandle>(null);
  const status = getVoucherStatus(voucher, now);
  const actionLabel = collected ? "Dùng ngay" : "Lưu vào ví";

  return (
    <AppSheet
      ref={sheetRef}
      header={{ title: "Điều kiện áp dụng", actionLabel: "Đóng điều kiện" }}
      snapPoints={["85%"]}
      fullWindowOnIOS
      enableContentPanningGesture={false}
      onDismiss={onClose}
    >
      <BottomSheetScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}>
        <View className="mt-4 gap-1 rounded-lg border border-card-border bg-surface-container-low p-4">
          <Text className="font-vietnam text-label-md text-primary">{voucher.label}</Text>
          <Text className="font-vietnam text-headline-sm text-ink">{voucher.title}</Text>
          <Text className="font-vietnam text-body-md text-muted">{voucher.summary}</Text>
          <Text selectable className="mt-2 self-start rounded bg-primary-container px-3 py-2 font-vietnam text-label-lg text-on-primary-container">{voucher.code}</Text>
        </View>
        <ConditionRow icon={CalendarDays} title="Thời gian hiệu lực" text={`Từ ${formatVoucherDate(voucher.startsAt)} đến ${formatVoucherDate(voucher.expiresAt)}.`} />
        <ConditionRow icon={Tag} title="Ưu đãi" text={voucher.benefit} />
        <ConditionRow icon={ShoppingBasket} title="Đơn hàng tối thiểu" text={voucher.minimumOrder} />
        <ConditionRow icon={ShoppingBasket} title="Sản phẩm áp dụng" text={voucher.products} />
        <ConditionRow icon={CreditCard} title="Phương thức thanh toán" text={voucher.paymentMethods} />
        <ConditionRow icon={Info} title="Lưu ý khác" text={voucher.notes} />
        <Text className="mt-2 font-vietnam text-body-sm text-muted">Dữ liệu voucher minh họa được lưu trên thiết bị này.</Text>
      </BottomSheetScrollView>
      <SheetFooter guardGesture>
        <PrimaryBtn title={status === "active" ? actionLabel : status === "upcoming" ? "Chưa đến giờ lưu" : "Voucher đã hết hạn"} fullWidth disabled={status !== "active"} onPress={() => { sheetRef.current?.dismiss(); onAction(); }} />
      </SheetFooter>
    </AppSheet>
  );
}

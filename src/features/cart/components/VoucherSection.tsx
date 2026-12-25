import { useTranslation } from "react-i18next";
import type { AppliedVouchers } from "@/features/cart/store/cart.store";
import { useAppColors } from "@/hooks/use-app-colors";
import { ChevronRight, Ticket } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export function VoucherSection({ vouchers, includeShipping, onPress }: {
  vouchers: AppliedVouchers;
  includeShipping: boolean;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const codes = [includeShipping ? vouchers.shipping : null, vouchers.product, ...Object.values(vouchers.shops ?? {})]
    .filter(Boolean).join(" · ");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={codes ? t("cart.chooseVouchersCurrentlyApplied", { codes }) : t("cart.chooseAVoucher")}
      onPress={onPress}
      className="min-h-14 flex-row items-center gap-3 rounded-lg border border-card-border bg-surface px-3 py-2.5 active:bg-surface-soft"
    >
      <View className="h-9 w-9 items-center justify-center rounded-md bg-primary-container">
        <Ticket color={colors.primary} size={18} />
      </View>
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className="font-vietnam text-label-md text-ink">Voucher</Text>
        <Text numberOfLines={1} className="font-vietnam text-body-sm text-muted">
          {codes || t(includeShipping ? "cart.chooseShippingAndProductVouchers" : "cart.chooseProductVoucher")}
        </Text>
      </View>
      {codes ? <View className="rounded-full bg-primary-container px-2 py-1">
        <Text className="font-vietnam text-card-label text-primary">Đã chọn</Text>
      </View> : null}
      <ChevronRight color={colors.muted} size={18} />
    </Pressable>
  );
}

import { WELCOME_VOUCHER, getCartTotals } from "@/features/cart/store/cart.store";
import { useAppColors } from "@/hooks/use-app-colors";
import { formatPrice } from "@/utils/pricing/format-price";
import { Percent, Ticket } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

type Totals = ReturnType<typeof getCartTotals>;

export function CartOffer({ totals }: { totals: Totals }) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const discount = totals.productVoucherCode === WELCOME_VOUCHER.code ? totals.platformDiscount : 0;

  return (
    <View className="gap-3 rounded-lg border border-card-border bg-surface p-4">
      <View className="flex-row items-center gap-2">
        <Ticket color={colors.primary} size={20} />
        <Text className="font-vietnam text-body-emphasis text-ink">Ưu đãi ADIGO</Text>
      </View>
      <View className="flex-row items-center gap-2 rounded bg-surface-container p-3">
        <View className="h-8 w-8 items-center justify-center rounded-full bg-primary">
          <Percent color={colors.onPrimary} size={16} />
        </View>
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-vietnam text-label-lg text-primary">{WELCOME_VOUCHER.code}</Text>
          <Text className="font-vietnam text-body-sm text-muted">
            {t("cart.saveUpTo", { percent: WELCOME_VOUCHER.percent, value2: formatPrice(WELCOME_VOUCHER.maxDiscount) })}
          </Text>
        </View>
        {discount > 0 ? (
          <Text className="font-vietnam text-label-lg tabular-nums text-primary">
            −{formatPrice(discount)}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

function SummaryRow({ label, amount, compact = false }: { label: string; amount: string; compact?: boolean }) {
  return (
    <View className="flex-row justify-between gap-2">
      <Text className={`min-w-0 flex-1 font-vietnam ${compact ? "text-body-sm" : "text-body-md"} text-muted`}>{label}</Text>
      <Text className={`font-vietnam ${compact ? "text-body-sm" : "text-body-emphasis"} tabular-nums text-ink`}>{amount}</Text>
    </View>
  );
}

export function CartSummary({
  selectedCount,
  totals,
  isPickup = false,
  compact = false,
}: {
  selectedCount: number;
  totals: Totals;
  isPickup?: boolean;
  compact?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <View className={`gap-2 rounded-lg border border-card-border bg-surface ${compact ? "p-3" : "p-4"}`}>
      <Text className={`font-vietnam ${compact ? "text-body-md" : "text-title-md"} text-ink`}>{t("cart.paymentDetails")}</Text>
      {totals.errors.map((error) => <Text key={error} accessibilityLiveRegion="polite" className="font-vietnam text-body-sm text-danger">{error}</Text>)}
      <SummaryRow label={t("cart.subtotalItems", { count: selectedCount })} amount={formatPrice(totals.subtotal)} compact={compact} />
      {totals.shopDiscount > 0 && <SummaryRow label="Ưu đãi của shop" amount={`−${formatPrice(totals.shopDiscount)}`} compact={compact} />}
      {totals.platformDiscount > 0 ? (
        <SummaryRow label={t("cart.productDiscount", { productVoucherCode: totals.productVoucherCode })} amount={`−${formatPrice(totals.platformDiscount)}`} compact={compact} />
      ) : null}
      <SummaryRow
        label={t(isPickup ? "cart.pickupFee" : "cart.estimatedChilledDeliveryFee")}
        amount={formatPrice(totals.shipping)}
        compact={compact}
      />
      {totals.shippingDiscount > 0 ? (
        <SummaryRow label={t("cart.shippingDiscount", { shippingVoucherCode: totals.shippingVoucherCode })} amount={`−${formatPrice(totals.shippingDiscount)}`} compact={compact} />
      ) : null}
      <View className="flex-row items-center justify-between gap-2 border-t border-border pt-3">
        <Text className={`flex-1 font-vietnam ${compact ? "text-body-md" : "text-body-emphasis"} text-ink`}>{t("cart.estimatedTotal")}</Text>
        <Text className={`font-vietnam ${compact ? "text-body-emphasis" : "text-title-md"} tabular-nums text-primary`}>{formatPrice(totals.total)}</Text>
      </View>
    </View>
  );
}

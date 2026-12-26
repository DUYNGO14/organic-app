import type { getCartTotals } from "@/features/cart/store/cart.store";
import { formatPrice } from "@/utils/pricing/format-price";
import { Text, View } from "react-native";

export function CartTotalsPanel({ totals }: { totals: ReturnType<typeof getCartTotals> }) {
  const rows = [{ label: "Tiền hàng", amount: totals.subtotal }, { label: "Phí giao hàng dự kiến", amount: totals.shipping },
  ...(totals.discount ? [{ label: "Tổng ưu đãi", amount: -totals.discount }] : [])];
  return <View className="gap-2 rounded-md border border-card-border bg-surface p-3">
    {rows.map((row) => <View key={row.label} className="flex-row justify-between gap-2">
      <Text className="min-w-0 flex-1 font-vietnam text-body-sm text-muted">{row.label}</Text>
      <Text className="font-vietnam text-label-sm tabular-nums text-ink">{row.amount < 0 ? "−" : ""}{formatPrice(Math.abs(row.amount))}</Text>
    </View>)}
    {totals.errors.map((error) => <Text key={error} accessibilityLiveRegion="polite" className="font-vietnam text-body-sm text-danger">{error}</Text>)}
  </View>;
}

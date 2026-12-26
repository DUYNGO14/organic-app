import { Checkbox } from "@/components/common";
import { formatPrice } from "@/utils/pricing/format-price";
import { Platform, Pressable, Text, View } from "react-native";

export function CartPurchaseBar({ count, checked, mixed, total, disabled, editing, onSelect, onCheckout, onRemove }: {
  count: number; checked: boolean; mixed: boolean; total: number; disabled: boolean; editing: boolean;
  onSelect: (checked: boolean) => void; onCheckout: () => void; onRemove: () => void;
}) {
  return <View testID="cart-purchase-bar" className="border-t border-card-border bg-surface px-3 pt-2" style={{ paddingBottom: Platform.OS === "android" ? 96 : 8 }}>
    <View className="flex-row flex-wrap items-center gap-2">
      <View className="min-h-12 flex-row items-center gap-1">
        <Checkbox checked={checked} indeterminate={mixed} onCheckedChange={onSelect} accessibilityLabel="Chọn tất cả sản phẩm" className="w-12 justify-center" />
        <Text className="font-vietnam text-card-label text-ink">Tất cả</Text>
      </View>
      {!editing ? <View className="min-w-20 flex-1 items-end gap-1">
        <Text className="font-vietnam text-card-meta text-muted">Tạm thanh toán</Text>
        <Text testID="cart-total" accessibilityLiveRegion="polite" className="font-vietnam text-card-price-compact tabular-nums text-primary">{formatPrice(total)}</Text>
      </View> : <View className="flex-1" />}
      <Pressable testID="cart-checkout" accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={editing ? onRemove : onCheckout}
        className={disabled ? "min-h-12 justify-center rounded bg-surface-container px-3" : editing ? "min-h-12 justify-center rounded bg-danger px-3" : "min-h-12 justify-center rounded bg-primary px-3"}>
        <Text className={disabled ? "font-vietnam text-label-sm text-muted" : editing ? "font-vietnam text-label-sm text-on-danger" : "font-vietnam text-label-sm text-on-primary"}>
          {editing ? `Xóa (${count})` : `Mua hàng (${count})`}
        </Text>
      </Pressable>
    </View>
  </View>;
}

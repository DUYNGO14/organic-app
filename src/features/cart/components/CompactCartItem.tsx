import { Checkbox, IconButton, StepperBtn } from "@/components/common";
import { ProductPhoto } from "@/components/product/ProductPhoto";
import { isAvailable, useCartStore, type CartLine } from "@/features/cart/store/cart.store";
import { useAppColors } from "@/hooks/use-app-colors";
import { formatPrice } from "@/utils/pricing/format-price";
import { router } from "expo-router";
import { Trash2 } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export function CompactCartItem({ line }: { line: CartLine }) {
  const colors = useAppColors();
  const setSelected = useCartStore((state) => state.setSelected);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const available = isAvailable(line);
  return <View testID={`cart-line-${line.product.id}`} className="border-t border-card-border px-2 py-2">
    <View className="flex-row items-start gap-2">
      <Checkbox checked={line.selected} disabled={!available} accessibilityLabel={`Chọn ${line.product.name}, ${line.pack.label}`}
        className="w-12 items-center justify-center" onCheckedChange={(checked) => setSelected(line.id, checked)} />
      <Pressable accessibilityRole="button" accessibilityLabel={`Xem ${line.product.name}`} className="mt-1 h-14 w-14 overflow-hidden rounded bg-surface-soft"
        onPress={() => router.push({ pathname: "/product/[productId]", params: { productId: line.product.id } })}>
        <ProductPhoto image={line.product.image} label={line.product.name} contain />
      </Pressable>
      <View className="min-w-0 flex-1 gap-1 pt-1">
        <Text numberOfLines={2} className="font-vietnam text-card-title text-ink">{line.product.name}</Text>
        <Text numberOfLines={2} className="font-vietnam text-card-meta text-muted">Phân loại: {line.pack.label}</Text>
        {!available ? <Text className="font-vietnam text-card-meta text-danger">Số lượng vượt tồn kho hoặc sản phẩm đã hết hàng</Text> : null}
      </View>
    </View>
    <View className="mt-1 flex-row flex-wrap items-center justify-between gap-1 pl-2">
      <View className="min-w-20 flex-1">
        <Text className="font-vietnam text-card-price-compact tabular-nums text-primary">{formatPrice(line.pack.price)}</Text>
        <Text className="font-vietnam text-card-meta text-muted">Đơn giá</Text>
      </View>
      <StepperBtn value={line.quantity} min={1} max={line.pack.stock} disabled={!available} label={`Số lượng ${line.product.name}`}
        onValueChange={(quantity) => setQuantity(line.id, quantity)} />
      <IconButton label={`Xóa ${line.product.name} khỏi giỏ`} size="lg" hitSlop={0} icon={<Trash2 size={16} color={colors.muted} />} onPress={() => remove(line.id)} />
    </View>
  </View>;
}

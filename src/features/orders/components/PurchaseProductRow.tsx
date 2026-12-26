import { ProductPhoto } from "@/components/product/ProductPhoto";
import { type OrderItem } from "@/fixtures/orders/orders.data";
import { formatPrice } from "@/utils/pricing/format-price";
import { router } from "expo-router";
import { Pressable,Text,View } from "react-native";

export function PurchaseProductRow({ item }: { item: OrderItem }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`Xem ${item.product.name}`} className="min-h-16 flex-row items-start gap-2"
    onPress={() => router.push({ pathname: "/product/[productId]", params: { productId: item.product.id } })}>
    <View className="h-14 w-14 overflow-hidden rounded border border-card-border bg-surface-soft">
      <ProductPhoto image={item.product.image} label={item.product.name} contain />
    </View>
    <View className="min-w-0 flex-1 gap-1">
      <Text numberOfLines={2} className="font-vietnam text-card-title text-ink">{item.product.name}</Text>
      <Text numberOfLines={1} className="font-vietnam text-card-meta text-muted">Phân loại: {item.product.subtitle}</Text>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="font-vietnam text-card-meta text-muted">x{item.quantity}</Text>
        <Text className="font-vietnam text-label-sm tabular-nums text-ink">{formatPrice(item.product.price)}</Text>
      </View>
    </View>
  </Pressable>;
}

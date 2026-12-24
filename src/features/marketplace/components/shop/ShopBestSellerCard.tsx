import { addToCart } from "@/features/cart";
import { useAppColors } from "@/hooks/use-app-colors";
import type { CatalogProduct } from "@/types/product";
import { formatPrice } from "@/utils/format-price";
import { toProductCardModel } from "@/utils/product-card-model";
import { router } from "expo-router";
import { ShoppingCart, Star } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { Image } from "expo-image";

export function ShopBestSellerCard({ product }: { product: CatalogProduct }) {
  const colors = useAppColors();
  const card = toProductCardModel(product);
  const open = () => router.push({ pathname: "/product/[productId]", params: { productId: product.id } });
  return <View className="w-36 overflow-hidden rounded border border-card-border bg-surface">
    <Pressable accessibilityRole="button" accessibilityLabel={`Xem ${product.name}`} onPress={open}>
      <Image source={product.image} accessibilityLabel={product.name} contentFit="cover" style={{ width: "100%", aspectRatio: 1.5 }} />
      <Text numberOfLines={2} className="mx-2 mt-1 min-h-8 font-vietnam text-card-title text-ink">{product.name}</Text>
      <Text className="mx-2 mt-1 font-vietnam text-label-md text-primary">{card.priceFrom ? "Từ " : ""}{formatPrice(card.price)}</Text>
    </Pressable>
    <View className="flex-row items-center pl-2">
      <View className="min-w-0 flex-1 flex-row items-center gap-0.5">
        {card.rating !== undefined ? <><Star size={10} color={colors.rating} fill={colors.rating} /><Text className="font-vietnam text-card-meta text-ink">{card.rating}</Text></> : null}
        {card.soldCount !== undefined ? <Text numberOfLines={1} className="shrink font-vietnam text-card-badge text-muted">({card.soldCount} đã bán)</Text> : null}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Thêm ${product.name} vào giỏ hàng`} disabled={!card.available}
        className="h-12 w-12 items-center justify-center" onPress={() => product.skus && product.skus.length > 1 ? open() : addToCart(product)}>
        <View className="h-6 w-6 items-center justify-center rounded-full bg-commerce-action"><ShoppingCart size={13} color={colors.onCommerceAction} /></View>
      </Pressable>
    </View>
  </View>;
}

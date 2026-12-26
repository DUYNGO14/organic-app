import { useAppColors } from "@/hooks/use-app-colors";
import type { CatalogProduct } from "@/types/product";
import { formatPrice } from "@/utils/pricing/format-price";
import { toProductCardModel } from "@/utils/products/product-card-model";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Star } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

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
    <View className="flex-row items-center px-2 pb-2">
      <View className="min-w-0 flex-1 flex-row items-center gap-0.5">
        {card.rating !== undefined ? <><Star size={10} color={colors.rating} fill={colors.rating} /><Text className="font-vietnam text-card-meta text-ink">{card.rating}</Text></> : null}
        {card.soldCount !== undefined ? <Text numberOfLines={1} className="shrink font-vietnam text-card-badge text-muted">({card.soldCount} đã bán)</Text> : null}
      </View>
    </View>
  </View>;
}

import { useAppColors } from "@/hooks/use-app-colors";
import { usePromotionTime } from "@/hooks/use-promotion-time";
import type { CatalogProduct } from "@/types/product";
import { formatPrice } from "@/utils/format-price";
import { toProductCardModel } from "@/utils/product-card-model";
import { selectProductPromotions } from "@/utils/product-card-promotions";
import { router } from "expo-router";
import { ShoppingCart, Star } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { SearchPhoto } from "./SearchPhoto";

export function SearchResultCard({ product, onAdd }: { product: CatalogProduct; onAdd: (product: CatalogProduct) => void }) {
  const colors = useAppColors();
  const now = usePromotionTime();
  const card = toProductCardModel(product);
  const { discount } = selectProductPromotions(card, now);
  const open = () => router.push({ pathname: "/product/[productId]", params: { productId: product.id } });
  return (
    <View testID={`search-result-${product.id}`} className="mx-1 mb-2 flex-1 overflow-hidden rounded-lg border border-card-border bg-surface">
      <Pressable accessibilityRole="button" accessibilityLabel={`Xem chi tiết ${product.name}`} onPress={open}>
        <View className="relative aspect-[1.1] overflow-hidden bg-surface-soft p-2">
          <SearchPhoto image={product.image} label={product.name} contain />
          {card.certification ? <View className="absolute left-2 top-2 rounded bg-commerce-action px-1.5 py-0.5">
            <Text className="font-vietnam text-card-badge text-on-commerce-action">{card.certification}</Text>
          </View> : null}
        </View>
        <Text numberOfLines={2} className="mx-2 mt-2 min-h-9 font-vietnam text-card-title text-ink">{product.name}</Text>
      </Pressable>
      <View className="mt-auto px-2 pb-1 pt-1">
        <Text className="font-vietnam text-card-price-compact text-primary">{card.priceFrom ? "Từ " : ""}{formatPrice(card.price)}</Text>
        <View className="min-h-4 flex-row flex-wrap gap-1">
          {discount ? <><Text className="font-vietnam text-card-meta text-muted line-through">{formatPrice(card.compareAtPrice!)}</Text>
            <Text className="font-vietnam text-card-meta text-primary">-{discount}%</Text></> : null}
        </View>
        <View className="flex-row items-center">
          <View className="min-w-0 flex-1 flex-row items-center gap-0.5">
            {card.rating !== undefined ? <><Star size={11} color={colors.rating} fill={colors.rating} /><Text className="font-vietnam text-card-meta text-ink">{card.rating}</Text></> : null}
            {card.soldCount !== undefined ? <Text numberOfLines={1} className="shrink font-vietnam text-card-meta text-muted">({card.soldCount.toLocaleString("vi-VN")} đã bán)</Text> : null}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Thêm ${product.name} vào giỏ hàng`} disabled={!card.available}
            accessibilityState={{ disabled: !card.available }} className="h-12 w-12 items-center justify-center"
            onPress={() => product.skus && product.skus.length > 1 ? open() : onAdd(product)}>
            <View className={card.available ? "h-7 w-7 items-center justify-center rounded-full bg-commerce-action" : "h-7 w-7 items-center justify-center rounded-full bg-surface-container"}>
              <ShoppingCart size={15} color={card.available ? colors.onCommerceAction : colors.muted} />
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

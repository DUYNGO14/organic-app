import { ProductCardImage } from "@/components/product/ProductCard/ProductCardImage";
import { useHomeActions } from "@/features/home/hooks/use-home-actions";
import { useAppColors } from "@/hooks/use-app-colors";
import { usePromotionTime } from "@/hooks/use-promotion-time";
import type { ProductCardModel } from "@/schemas/product-card.schema";
import { formatPrice } from "@/utils/pricing/format-price";
import { canCompareProductPrice, selectProductPromotions } from "@/utils/promotions/product-card-promotions";
import { Flame } from "lucide-react-native";
import { Pressable, Text, View, useWindowDimensions, type LayoutChangeEvent } from "react-native";

export function HomeFlashSaleCard({ product, onLayout }: { product: ProductCardModel; onLayout?: (event: LayoutChangeEvent) => void }) {
  const colors = useAppColors();
  const now = usePromotionTime();
  const { width } = useWindowDimensions();
  const { openProduct } = useHomeActions();
  const { discount } = selectProductPromotions(product, now);
  return (
    <Pressable onLayout={onLayout} testID={`home-flash-card-${product.id}`} accessibilityRole="button"
      accessibilityLabel={`Xem ưu đãi ${product.name}`} onPress={() => openProduct(product)}
      style={{ width: width < 360 ? 116 : 128 }} className="overflow-hidden rounded border border-card-border bg-surface active:opacity-80">
      <View className="relative">
        <ProductCardImage product={product} compact />
        {discount > 0 ? <Text className="absolute left-0 top-0 rounded-br bg-commerce-action px-1 py-0.5 font-vietnam text-card-badge text-on-commerce-action">−{discount}%</Text> : null}
      </View>
      <View className="gap-0.5 p-1.5">
        <Text numberOfLines={1} className="font-vietnam text-card-label text-ink">{product.name}</Text>
        <Text className="font-vietnam text-card-price-compact text-primary">{product.priceFrom ? "Từ " : ""}{formatPrice(product.price)}</Text>
        {canCompareProductPrice(product, now) ? <Text numberOfLines={1} className="font-vietnam text-card-badge text-muted line-through">{formatPrice(product.compareAtPrice!)}</Text> : null}
        {product.soldCount !== undefined ? <View className="mt-0.5 flex-row items-center gap-0.5 rounded-full bg-secondary-container px-1 py-0.5">
          <Flame size={9} color={colors.onSecondaryContainer} />
          <Text numberOfLines={1} className="shrink font-vietnam text-card-badge text-on-secondary-container">Đã bán {product.soldCount.toLocaleString("vi-VN")}</Text>
        </View> : null}
      </View>
    </Pressable>
  );
}

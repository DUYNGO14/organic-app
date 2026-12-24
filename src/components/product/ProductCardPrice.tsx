import { useAppColors } from "@/hooks/use-app-colors";
import { cn } from "@/lib/cn";
import type { ProductCardModel } from "@/schemas/product-card.schema";
import { formatPrice } from "@/utils/format-price";
import { canCompareProductPrice, selectProductPromotions } from "@/utils/product-card-promotions";
import { ShoppingCart } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export function ProductCardPrice({ product, now, compact, onAdd }: {
  product: ProductCardModel; now: number; compact: boolean; onAdd?: () => void;
}) {
  const colors = useAppColors();
  const comparable = canCompareProductPrice(product, now);
  const { discount } = selectProductPromotions(product, now);
  return (
    <View className="flex-row items-center justify-between gap-1">
      <View className="min-w-0 flex-1 gap-0.5">
        <Text testID={`product-card-price-${product.id}`} className={compact
          ? "font-vietnam text-card-price-compact text-primary" : "font-vietnam text-card-price text-primary"}
          style={{ fontVariant: ["tabular-nums"] }}>
          {product.priceFrom ? "Từ " : ""}{formatPrice(product.price)}
        </Text>
        {comparable ? <View className="flex-row flex-wrap items-center gap-1">
          <Text className="font-vietnam text-card-meta text-muted line-through">{formatPrice(product.compareAtPrice!)}</Text>
          {discount > 0 ? <Text testID={`product-card-discount-${product.id}`}
            className="rounded bg-secondary-container px-1 font-vietnam text-card-badge text-on-secondary-container">−{discount}%</Text> : null}
        </View> : null}
      </View>
      {onAdd ? <Pressable accessibilityRole="button" accessibilityLabel={`Thêm ${product.name} vào giỏ hàng`}
        accessibilityState={{ disabled: !product.available }} disabled={!product.available} onPress={onAdd}
        className={cn("h-12 w-12 items-center justify-center rounded-md active:opacity-70",
          compact && "-mr-2", !product.available && "opacity-30")}>
        <View className="h-8 w-8 items-center justify-center rounded bg-commerce-action">
          <ShoppingCart size={16} color={colors.onCommerceAction} />
        </View>
      </Pressable> : null}
    </View>
  );
}

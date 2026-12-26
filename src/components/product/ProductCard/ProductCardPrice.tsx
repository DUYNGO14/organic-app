import type { ProductCardModel } from "@/schemas/product-card.schema";
import { formatPrice } from "@/utils/pricing/format-price";
import { canCompareProductPrice, selectProductPromotions } from "@/utils/promotions/product-card-promotions";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";

export function ProductCardPrice({ product, now, compact }: {
  product: ProductCardModel; now: number; compact: boolean;
}) {
  const { t } = useTranslation();
  const comparable = canCompareProductPrice(product, now);
  const { discount } = selectProductPromotions(product, now);
  return (
    <View className="flex-row items-center gap-1">
      <View className="min-w-0 flex-1 gap-0.5">
        <Text testID={`product-card-price-${product.id}`} className={compact
          ? "font-vietnam text-card-price-compact text-primary" : "font-vietnam text-card-price text-primary"}
          style={{ fontVariant: ["tabular-nums"] }}>
          {product.priceFrom ? `${t("common.from")} ` : ""}{formatPrice(product.price)}
        </Text>
        {comparable ? <View className="flex-row flex-wrap items-center gap-1">
          <Text className="font-vietnam text-card-meta text-muted line-through">{formatPrice(product.compareAtPrice!)}</Text>
          {discount > 0 ? <Text testID={`product-card-discount-${product.id}`}
            className="rounded bg-secondary-container px-1 font-vietnam text-card-badge text-on-secondary-container">−{discount}%</Text> : null}
        </View> : null}
      </View>
    </View>
  );
}

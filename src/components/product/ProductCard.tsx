import { usePromotionTime } from "@/hooks/use-promotion-time";
import { cn } from "@/lib/cn";
import type { ProductCardModel, ProductPromotion } from "@/schemas/product-card.schema";
import { promotionIsActive, selectProductPromotions } from "@/utils/product-card-promotions";
import { useState } from "react";
import { Pressable, View, type LayoutChangeEvent } from "react-native";
import { ProductCardBenefits } from "./ProductCardBenefits";
import { ProductCardImage } from "./ProductCardImage";
import { ProductCardPrice } from "./ProductCardPrice";
import { ProductCardPromotionStrip } from "./ProductCardPromotionStrip";
import { ProductCardSummary } from "./ProductCardSummary";

export type ProductCardProps = {
  product: ProductCardModel;
  className?: string;
  onPress?: () => void;
  onAdd?: () => void;
  onPromotionPress?: (promotion: ProductPromotion) => void;
  onLayout?: (event: LayoutChangeEvent) => void;
};

export function ProductCard({ product, className, onPress, onAdd, onPromotionPress, onLayout }: ProductCardProps) {
  const now = usePromotionTime();
  const [width, setWidth] = useState(176);
  const { imageLabel, benefits } = selectProductPromotions(product, now);
  const campaign = product.available ? product.promotions.find((promotion) =>
    ["flash_sale", "campaign"].includes(promotion.type) && promotion.label === imageLabel && promotionIsActive(promotion, now)) : undefined;
  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
    onLayout?.(event);
  };
  const accessibilityLabel = "Xem chi tiết " + product.name;
  return (
    <View onLayout={handleLayout} testID={"product-card-" + product.id}
      className={cn("overflow-hidden rounded-md border border-card-border bg-surface", className)}>
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel}
        disabled={!onPress} onPress={onPress} className="active:opacity-80">
        <ProductCardImage product={product} imageLabel={campaign ? undefined : imageLabel} />
      </Pressable>
      {campaign ? <ProductCardPromotionStrip promotion={campaign} now={now} compact={width < 156} /> : null}
      <View className="grow px-2 pb-2 pt-2">
        <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel}
          disabled={!onPress} onPress={onPress} className="active:opacity-80">
          <ProductCardSummary product={product} compact={width < 156} />
        </Pressable>
        <View className="mt-auto gap-1 pt-1">
          <ProductCardPrice product={product} now={now} compact={width < 156} onAdd={onAdd} />
          <ProductCardBenefits benefits={benefits} onPress={onPromotionPress} />
        </View>
      </View>
    </View>
  );
}

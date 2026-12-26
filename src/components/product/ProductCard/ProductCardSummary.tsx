import { useAppColors } from "@/hooks/use-app-colors";
import type { ProductCardModel } from "@/schemas/product-card.schema";
import { Star } from "lucide-react-native";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { getFormattingLocale } from "@/localization";

export function ProductCardSummary({ product, compact = false }: { product: ProductCardModel; compact?: boolean }) {
  const colors = useAppColors();
  const { t } = useTranslation();
  const hasRating = product.rating !== undefined && (product.reviewCount ?? 0) > 0;
  return (
    <View className="gap-1">
      {product.shopName || hasRating || product.soldCount !== undefined ? <View className="flex-row items-center justify-between gap-1">
        <Text numberOfLines={1} className="min-w-0 flex-1 font-vietnam text-card-meta uppercase text-muted">{product.shopName}</Text>
        {hasRating || product.soldCount !== undefined ? <View className="flex-row items-center gap-0.5"
          accessibilityLabel={[hasRating ? t("common.ratingStars", { count: product.rating!.toFixed(1) }) : null,
            product.soldCount !== undefined ? t("common.soldCount", { count: product.soldCount }) : null].filter(Boolean).join(". ")}>
          {hasRating ? <>
            <Star size={10} color={colors.rating} fill={colors.rating} />
            <Text className="font-vietnam text-card-label text-ink">{product.rating!.toFixed(1)}</Text>
          </> : null}
          {!compact && product.soldCount !== undefined ? <Text className="font-vietnam text-card-meta text-muted">{hasRating ? " · " : ""}{t("common.soldCount", { count: product.soldCount.toLocaleString(getFormattingLocale()) })}</Text> : null}
        </View> : null}
      </View> : null}
      <Text testID={`product-card-title-${product.id}`} numberOfLines={2}
        className="min-h-[36px] font-vietnam text-card-title text-ink">{product.name}</Text>
      {product.certification ? <Text numberOfLines={1} className="font-vietnam text-card-badge text-primary">{product.certification}</Text> : null}
    </View>
  );
}

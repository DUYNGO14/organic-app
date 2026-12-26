import { useAppColors } from "@/hooks/use-app-colors";
import type { Product } from "@/types/product";
import { Star } from "lucide-react-native";
import { Text, View } from "react-native";
import { useProductReviewSummary } from "@/features/products/hooks/use-product-reviews";

export function ProductInfoMetadata({ product }: { product: Product }) {
  const colors = useAppColors();
  const { rating, reviewCount } = useProductReviewSummary(product);
  const hasReviews = rating !== undefined && reviewCount > 0;
  return (
    <View className="mt-2 flex-row flex-wrap items-center gap-x-2 gap-y-1">
      {hasReviews ? (
        <View className="flex-row items-center gap-1">
          <Star color={colors.rating} fill={colors.rating} size={13} />
          <Text className="font-vietnam text-body-sm text-ink">{rating!.toFixed(1)}</Text>
          <Text className="font-vietnam text-body-sm text-muted">({reviewCount} đánh giá)</Text>
        </View>
      ) : (
        <Text className="font-vietnam text-body-sm text-muted">Chưa có đánh giá</Text>
      )}
      {product.soldCount !== undefined ? (
        <Text className="font-vietnam text-body-sm text-muted">· Đã bán {product.soldCount.toLocaleString("vi-VN")}</Text>
      ) : null}
    </View>
  );
}

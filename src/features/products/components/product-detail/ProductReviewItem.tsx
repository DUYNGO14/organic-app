import { type ProductReview } from "@/fixtures/products/product-reviews.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { Star } from "lucide-react-native";
import { Text, View } from "react-native";

export function ProductReviewItem({ review }: { review: ProductReview }) {
  const colors = useAppColors();
  return (
    <View className="border-t border-card-border py-3">
      <View className="flex-row items-center gap-2">
        <View className="h-7 w-7 items-center justify-center rounded-full bg-secondary-container">
          <Text className="font-vietnam text-card-label text-on-secondary-container">{review.initials}</Text>
        </View>
        <Text className="min-w-0 flex-1 font-vietnam text-body-sm text-ink">{review.name}</Text>
        <Text className="font-vietnam text-card-meta text-muted">{review.date}</Text>
      </View>
      <View className="mt-1.5 flex-row items-center gap-2">
        <View accessibilityLabel={`${review.rating} trên 5 sao`} className="flex-row gap-0.5">
          {Array.from({ length: 5 }, (_, index) => (
            <Star key={index} size={11} color={colors.rating} fill={index < review.rating ? colors.rating : "transparent"} />
          ))}
        </View>
        <Text className="font-vietnam text-card-meta text-muted">Phân loại: {review.variant}</Text>
      </View>
      <View className="mt-1.5 flex-row items-start gap-3">
        <Text className="flex-1 font-vietnam text-body-sm text-ink">{review.comment}</Text>
        {review.image ? (
          <View className="h-16 w-16 overflow-hidden rounded-lg bg-surface-soft">
            <Image accessibilityLabel="Ảnh trong đánh giá sản phẩm" source={review.image} contentFit="cover"
              cachePolicy="disk" style={{ width: "100%", height: "100%" }} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

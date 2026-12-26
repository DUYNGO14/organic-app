import { ShopPhoto } from "@/features/marketplace/components/shop/ShopPhoto";
import { ShopStars } from "@/features/marketplace/components/shop/ShopStars";
import { useAppColors } from "@/hooks/use-app-colors";
import { type ShopReview } from "@/types/shop-review";
import { ThumbsUp } from "lucide-react-native";
import { useState } from "react";
import { Pressable,Text,View } from "react-native";

export function ShopReviewItem({ review, onPhoto }: { review: ShopReview; onPhoto: (source: string) => void }) {
  const colors = useAppColors();
  const [helpful, setHelpful] = useState(false);
  return <View testID={`shop-review-${review.id}`} className="mx-3 border-b border-card-border py-3">
    <View className="flex-row items-center gap-2">
      <View className="h-8 w-8 items-center justify-center rounded-full bg-secondary-container"><Text className="font-vietnam text-label-sm text-on-secondary-container">{review.initials}</Text></View>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-vietnam text-body-sm text-ink">{review.user}</Text>
        <Text className="font-vietnam text-card-meta text-muted">{review.date} · Phân loại: {review.variant}</Text>
      </View>
      <ShopStars rating={review.rating} size={11} />
    </View>
    <Text className="mt-2 font-vietnam text-body-sm text-ink">{review.text}</Text>
    {review.images.length ? <View className="mt-2 flex-row flex-wrap gap-2">
      {review.images.map((source, index) => <Pressable key={`${source}-${index}`} accessibilityRole="button" accessibilityLabel={`Xem ảnh ${index + 1} của ${review.user}`}
        onPress={() => onPhoto(source)} className="h-14 w-14 overflow-hidden rounded">
        <ShopPhoto source={source} label={`Đánh giá của ${review.user}`} />
      </Pressable>)}
    </View> : null}
    {review.response ? <View className="mt-2 gap-1 rounded bg-surface-soft p-2">
      <Text className="font-vietnam text-label-sm text-ink">Phản hồi từ Shop:</Text>
      <Text className="font-vietnam text-body-sm text-ink">{review.response}</Text>
    </View> : null}
    <Pressable accessibilityRole="button" aria-pressed={helpful} accessibilityLabel={`Hữu ích · ${review.user}`} onPress={() => setHelpful(!helpful)}
      className="min-h-12 flex-row items-center justify-end gap-1 self-end px-2">
      <ThumbsUp size={13} color={helpful ? colors.primary : colors.muted} />
      <Text className={helpful ? "font-vietnam text-card-meta text-primary" : "font-vietnam text-card-meta text-muted"}>Hữu ích{helpful ? " (1)" : ""}</Text>
    </Pressable>
  </View>;
}

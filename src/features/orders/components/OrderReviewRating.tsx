import type { useOrderReview } from "@/features/orders/hooks/use-order-review";
import { ratingLabels } from "@/features/orders/utils/order-review-options";
import { Star } from "lucide-react-native";
import {
Pressable,
Text,
View
} from "react-native";
export function OrderReviewRating({ model }: { model: ReturnType<typeof useOrderReview> }) {
  const { t, rating, setRating, colors } = model;
  return (<View className="items-center gap-3">
    <Text className="font-vietnam text-body-emphasis text-ink">
      {t("orders.howSatisfiedAreYouWithThis")}</Text>
    <View className="w-full flex-row" accessibilityRole="radiogroup">
      {[1, 2, 3, 4, 5].map((value) => (
        <Pressable
          key={value}
          accessibilityLabel={t("orders.starRating", { count: value, rating: t(ratingLabels[value - 1]) })}
          accessibilityRole="radio"
          accessibilityState={{ checked: rating === value }}
          className="min-h-12 flex-1 items-center justify-center rounded active:bg-surface-container"
          onPress={() => setRating(value)}
        >
          <Star
            color={rating >= value ? colors.rating : colors.border}
            fill={rating >= value ? colors.rating : "none"}
            size={32}
          />
        </Pressable>
      ))}
    </View>
    <Text
      accessibilityLiveRegion="polite"
      className={`font-vietnam text-label-md ${rating ? "text-primary" : "text-muted"}`}
    >
      {rating ? t(ratingLabels[rating - 1]) : t("orders.tapToSelectARating")}
    </Text>
  </View>);
}

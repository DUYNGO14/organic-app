import { useAppColors } from "@/hooks/use-app-colors";
import type { Product } from "@/types/product";
import { ChevronDown, MessageSquare, Star } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { productReviewFilters, useProductReviews } from "@/features/products/hooks/use-product-reviews";
import { DetailCard } from "@/features/products/components/product-detail/DetailCard";
import { ProductReviewItem } from "@/features/products/components/product-detail/ProductReviewItem";

export function ProductReviewsCard({ product }: { product: Product }) {
  const colors = useAppColors();
  const state = useProductReviews(product);
  return (
    <DetailCard>
      <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
        <Text accessibilityRole="header" className="font-vietnam text-label-lg text-ink">Đánh giá sản phẩm</Text>
        {state.rating !== undefined && state.reviewCount > 0 ? (
          <View className="flex-row items-center gap-1">
            <Star color={colors.rating} fill={colors.rating} size={13} />
            <Text className="font-vietnam text-label-md text-ink">{state.rating.toFixed(1)}/5</Text>
            <Text className="font-vietnam text-label-sm text-muted">({state.reviewCount})</Text>
          </View>
        ) : null}
      </View>
      <View className="mt-1 flex-row flex-wrap gap-x-2">
        {productReviewFilters.map((option) => (
          <Pressable key={option.id} accessibilityRole="button" accessibilityState={{ selected: state.filter === option.id }}
            aria-pressed={state.filter === option.id}
            onPress={() => state.setFilter(option.id)} className="min-h-12 justify-center py-1">
            <View className={state.filter === option.id
              ? "rounded-full border border-primary bg-secondary-container px-2.5 py-1"
              : "rounded-full border border-border bg-surface px-2.5 py-1"}>
              <Text className={state.filter === option.id
                ? "font-vietnam text-body-sm text-on-secondary-container"
                : "font-vietnam text-body-sm text-muted"}>{option.label}</Text>
            </View>
          </Pressable>
        ))}
      </View>
      {state.reviews.length ? state.reviews.map((review) => <ProductReviewItem key={review.id} review={review} />) : (
        <View className="items-center gap-2 border-t border-card-border py-4">
          <MessageSquare size={22} color={colors.muted} />
          <Text className="text-center font-vietnam text-body-sm text-muted">
            {state.filter !== "all" ? "Chưa có đánh giá phù hợp." : state.reviewCount > 0
              ? "Nội dung đánh giá đang được cập nhật." : "Chưa có đánh giá cho sản phẩm này."}
          </Text>
        </View>
      )}
      {state.total > 2 ? (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: state.expanded }}
          aria-expanded={state.expanded}
          onPress={() => state.setExpanded(!state.expanded)} className="min-h-12 flex-row items-center justify-center gap-1 border-t border-card-border">
          <Text className="font-vietnam text-body-sm text-primary">{state.expanded ? "Thu gọn" : "Xem thêm đánh giá"}</Text>
          <ChevronDown size={14} color={colors.primary} style={{ transform: [{ rotate: state.expanded ? "180deg" : "0deg" }] }} />
        </Pressable>
      ) : null}
    </DetailCard>
  );
}

import { Pressable, Text, View } from "react-native";
import type { ShopReviewFilter } from "../../types/shop-review";

const filters: { id: ShopReviewFilter; label: string }[] = [
  { id: "all", label: "Tất cả" }, { id: "media", label: "Có hình ảnh" }, { id: "5star", label: "5 Sao" },
  { id: "text", label: "Có bình luận" }, { id: "4star", label: "4 Sao" },
];
export function ShopReviewFilters({ active, counts, onSelect }: {
  active: ShopReviewFilter; counts: Record<ShopReviewFilter, number>; onSelect: (filter: ShopReviewFilter) => void;
}) {
  return <View className="flex-row flex-wrap gap-x-2 px-3 py-2">
    {filters.map((filter) => <Pressable key={filter.id} accessibilityRole="button" aria-pressed={active === filter.id}
      testID={`shop-review-filter-${filter.id}`} onPress={() => onSelect(filter.id)} className="min-h-12 justify-center">
      <View className={active === filter.id ? "rounded-full border border-primary bg-primary px-2.5 py-1.5" : "rounded-full border border-card-border bg-surface px-2.5 py-1.5"}>
        <Text className={active === filter.id ? "font-vietnam text-body-sm text-on-primary" : "font-vietnam text-body-sm text-ink"}>{filter.label} ({counts[filter.id]})</Text>
      </View>
    </Pressable>)}
  </View>;
}

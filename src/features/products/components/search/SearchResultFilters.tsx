import { Pressable, ScrollView, Text, View } from "react-native";
import type { SearchResultsState } from "@/features/products/hooks/use-search-results";
import type { SearchSort } from "@/features/products/utils/search-results";
import { SearchChip } from "@/features/products/components/search/SearchChip";

const sorts: { id: SearchSort; label: string }[] = [
  { id: "relevant", label: "Liên quan" }, { id: "sold", label: "Bán chạy" }, { id: "new", label: "Mới nhất" }, { id: "price-asc", label: "Giá" },
];
const quickFilters = [{ id: "VietGAP", label: "VietGAP" }, { id: "Organic", label: "Organic" }, { id: "fast", label: "Giao nhanh 2H" }, { id: "sale", label: "Đang giảm giá" }];

export function SearchResultFilters({ state }: { state: SearchResultsState }) {
  return (
    <View className="border-b border-card-border bg-surface">
      <View accessibilityRole="tablist" className="flex-row border-b border-card-border">
        {sorts.map((option) => {
          const price = option.id === "price-asc";
          const selected = price ? state.sort.startsWith("price") : state.sort === option.id;
          return <Pressable key={option.id} accessibilityRole="tab" aria-selected={selected} accessibilityState={{ selected }}
            onPress={() => state.setSort(price && state.sort === "price-asc" ? "price-desc" : option.id)}
            className={selected ? "min-h-12 flex-1 items-center justify-center border-b-2 border-primary" : "min-h-12 flex-1 items-center justify-center"}>
            <Text className={selected ? "font-vietnam text-body-sm text-primary" : "font-vietnam text-body-sm text-muted"}>
              {option.label}{price ? state.sort === "price-desc" ? " ↓" : " ↑" : ""}
            </Text>
          </Pressable>;
        })}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
        {quickFilters.map((option) => <SearchChip key={option.id} label={option.label}
          selected={state.quick.includes(option.id) || state.filters.certifications.includes(option.id)} onPress={() => state.toggle(option.id)} />)}
      </ScrollView>
    </View>
  );
}

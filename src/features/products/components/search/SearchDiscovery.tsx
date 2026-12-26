import { PopularSearchItem } from "@/features/products/components/search/PopularSearchItem";
import { SearchChip } from "@/features/products/components/search/SearchChip";
import { useProductSearchHistoryStore } from "@/features/products/store/product-search-history.store";
import { popularSearches, suggestedSearchCategories } from "@/fixtures/products/search-discovery.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { Flame } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export function SearchDiscovery({ onSearch }: { onSearch: (query: string, categoryId?: string) => void }) {
  const colors = useAppColors();
  const recent = useProductSearchHistoryStore((state) => state.recent);
  const clear = useProductSearchHistoryStore((state) => state.clear);
  return (
    <View className="gap-5 px-4 pb-8 pt-2">
      {recent.length ? (
        <View>
          <View className="flex-row items-center justify-between">
            <Text className="font-vietnam text-label-lg text-ink">Lịch sử tìm kiếm</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Xóa lịch sử tìm kiếm" onPress={clear} className="min-h-12 min-w-12 items-end justify-center">
              <Text className="font-vietnam text-body-sm text-muted">Xóa</Text>
            </Pressable>
          </View>
          <View className="flex-row flex-wrap gap-x-2">{recent.map((term) => <SearchChip key={term} label={term} onPress={() => onSearch(term)} />)}</View>
        </View>
      ) : null}
      <View className="gap-3">
        <View className="flex-row items-center gap-1">
          <Text className="font-vietnam text-label-lg text-ink">Tìm kiếm phổ biến</Text><Flame size={15} color={colors.rating} />
        </View>
        <View className="flex-row flex-wrap justify-between gap-y-2">
          {popularSearches.map((item) => <PopularSearchItem key={item.id} item={item} onPress={() => onSearch(item.query, item.categoryId)} />)}
        </View>
      </View>
      <View>
        <Text className="mb-2 font-vietnam text-label-lg text-ink">Gợi ý danh mục</Text>
        <View className="flex-row flex-wrap gap-x-2">
          {suggestedSearchCategories.map((item) => <SearchChip key={item.id} label={item.label} onPress={() => onSearch("", item.id)} />)}
        </View>
      </View>
    </View>
  );
}

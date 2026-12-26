import { SearchPhoto } from "@/features/products/components/search/SearchPhoto";
import { type popularSearches } from "@/fixtures/products/search-discovery.data";
import { Pressable, Text, View } from "react-native";

export function PopularSearchItem({ item, onPress }: { item: typeof popularSearches[number]; onPress: () => void }) {
  return (
    <Pressable testID={`popular-search-${item.id}`} accessibilityRole="button" onPress={onPress} className="min-h-20 flex-row items-center gap-2 rounded-lg border border-card-border bg-surface p-2"
      style={{ width: "48.5%" }}>
      <View className="h-12 w-12 overflow-hidden rounded bg-surface-soft"><SearchPhoto image={item.image} label={item.title} /></View>
      <Text numberOfLines={2} className="min-w-0 flex-1 font-vietnam text-body-sm text-ink">{item.title}</Text>
    </Pressable>
  );
}

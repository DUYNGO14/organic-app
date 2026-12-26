import { Pressable, Text, View } from "react-native";
import { SearchPhoto } from "@/features/products/components/search/SearchPhoto";

export function CategoryQuickItem({ id, label, image, selected, onSelect }: {
  id: string; label: string; image: string; selected: boolean; onSelect: () => void;
}) {
  return <Pressable testID={`category-quick-${id}`} accessibilityRole="button" accessibilityLabel={`Nhóm ${label.replace(/\n/g, " ")}`}
    accessibilityState={{ selected }} onPress={onSelect} className="w-16 items-center gap-1 py-2">
    <View className={selected ? "h-14 w-14 rounded-full border-2 border-primary bg-secondary-container p-0.5" : "h-14 w-14 rounded-full border border-card-border bg-surface p-0.5"}>
      <View className="flex-1 overflow-hidden rounded-full"><SearchPhoto image={image} label={label.replace(/\n/g, " ")} /></View>
    </View>
    <Text numberOfLines={2} className={selected ? "text-center font-vietnam text-card-label text-primary" : "text-center font-vietnam text-card-label text-ink"}>{label}</Text>
  </Pressable>;
}

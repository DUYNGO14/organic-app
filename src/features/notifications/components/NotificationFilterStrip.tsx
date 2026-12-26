import { Pressable, ScrollView, Text, View } from "react-native";
import { notificationFilters, type NotificationFilter } from "@/features/notifications/utils/notification-filters";

export function NotificationFilterStrip({ selected, onSelect }: { selected: NotificationFilter; onSelect: (filter: NotificationFilter) => void }) {
  return <View className="border-b border-card-border bg-surface">
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 6 }}>
      {notificationFilters.map((filter) => <Pressable key={filter.id} testID={`notification-filter-${filter.id}`} accessibilityRole="button"
        accessibilityState={{ selected: selected === filter.id }} onPress={() => onSelect(filter.id)} className="min-h-12 justify-center py-2">
        <View className={selected === filter.id ? "rounded-full bg-primary px-3 py-1.5" : "rounded-full bg-secondary-container/60 px-3 py-1.5"}>
          <Text className={selected === filter.id ? "font-vietnam text-card-label text-on-primary" : "font-vietnam text-card-label text-primary"}>{filter.label}</Text>
        </View>
      </Pressable>)}
    </ScrollView>
  </View>;
}

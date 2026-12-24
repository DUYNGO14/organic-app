import { Pressable, Text, View } from "react-native";

export function SearchChip({ label, selected = false, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} aria-pressed={selected}
      onPress={onPress} className="min-h-12 justify-center py-1">
      <View className={selected ? "rounded-full border border-primary bg-secondary-container px-3 py-1.5" : "rounded-full border border-card-border bg-surface px-3 py-1.5"}>
        <Text className={selected ? "font-vietnam text-body-sm text-on-secondary-container" : "font-vietnam text-body-sm text-ink"}>{label}</Text>
      </View>
    </Pressable>
  );
}

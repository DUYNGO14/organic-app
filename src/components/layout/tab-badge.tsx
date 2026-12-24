import { Text, View } from "react-native";

export function RouteBadge({ badge }: { badge?: number | boolean }) {
  if (!badge) return null;

  if (typeof badge === "boolean") {
    return (
      <View className="absolute right-1 top-1 h-2 w-2 rounded-full border border-surface bg-secondary dark:bg-primary" />
    );
  }

  return (
    <View className="absolute -right-1 -top-1 min-h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1">
      <Text className="font-vietnam text-label-sm font-bold text-on-primary">
        {badge > 99 ? "99+" : badge}
      </Text>
    </View>
  );
}


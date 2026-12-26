import { type ReactNode } from "react";
import { Text,View } from "react-native";

export function InfoRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <View className="flex-row items-start gap-3">
      <View className="mt-0.5 h-9 w-9 items-center justify-center rounded-full bg-primary-container">{icon}</View>
      <View className="min-w-0 flex-1">
        <Text className="font-vietnam text-label-sm text-muted">{label}</Text>
        <Text className="font-vietnam text-body-sm text-ink">{value}</Text>
      </View>
    </View>
  );
}

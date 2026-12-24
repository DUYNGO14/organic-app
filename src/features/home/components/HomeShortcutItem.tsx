import { useAppColors } from "@/hooks/use-app-colors";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export function HomeShortcutItem({ label, accessibilityLabel, Icon, onPress }: {
  label: string; accessibilityLabel?: string; Icon: LucideIcon; onPress: () => void;
}) {
  const colors = useAppColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} onPress={onPress}
      className="min-h-[68px] w-1/4 items-center justify-center gap-1 rounded px-1 py-1.5 active:bg-surface-container-low">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-secondary-container/60">
        <Icon size={23} strokeWidth={1.5} color={colors.onSecondaryContainer} />
      </View>
      <Text numberOfLines={1} className="font-vietnam text-card-label text-ink">{label}</Text>
    </Pressable>
  );
}

import { useAppColors } from "@/hooks/use-app-colors";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export function HeaderAction({ icon: Icon, label, count = 0, onPress }: {
  icon: LucideIcon; label: string; count?: number; onPress: () => void;
}) {
  const colors = useAppColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      className="relative h-12 w-12 items-center justify-center rounded-full active:bg-surface-soft">
      <Icon size={21} color={colors.ink} />
      {count > 0 ? (
        <View pointerEvents="none" className="absolute right-1 top-0.5 min-h-4 min-w-4 items-center justify-center rounded-full border border-surface bg-primary px-1">
          <Text className="font-vietnam text-card-badge text-on-primary">{count > 99 ? "99+" : count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

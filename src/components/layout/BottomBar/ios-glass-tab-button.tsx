import { RouteBadge } from "@/components/layout/BottomBar/tab-badge";
import { useAppColors } from "@/hooks/use-app-colors";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

type Props = {
  label: string;
  name: string;
  Icon: LucideIcon;
  active: boolean;
  badge?: number;
  onPress: () => void;
};

export function IosGlassTabButton({ label, name, Icon, active, badge, onPress }: Props) {
  const colors = useAppColors();
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      testID={`tab-${name}`}
      onPress={onPress}
      className="flex-1 items-center justify-center gap-0.5 rounded-full px-0.5"
      style={({ pressed }) => ({
        minHeight: 60,
        backgroundColor: active ? `${colors.primary}24` : pressed ? `${colors.primary}14` : "transparent",
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View className="relative h-6 w-9 items-center justify-center">
        <Icon color={active ? colors.primary : colors.muted} size={22}
          fill={active && name === "home" ? colors.primary : "none"}
          strokeWidth={active ? 2.2 : 1.8} />
        <RouteBadge badge={badge} />
      </View>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}
        className={`w-full text-center font-vietnam text-label-sm ${active ? "text-primary" : "text-muted"}`}>
        {label}
      </Text>
    </Pressable>
  );
}

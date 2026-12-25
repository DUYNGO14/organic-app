import { ChevronRight, type LucideIcon } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";

export function ProfileMenuRow({
  label,
  subtitle,
  Icon,
  divided = false,
  expanded,
  onPress,
}: {
  label: string;
  subtitle?: string;
  Icon: LucideIcon;
  divided?: boolean;
  expanded?: boolean;
  onPress: () => void;
}) {
  const colors = useAppColors();
  return <Pressable accessibilityRole="button" accessibilityLabel={subtitle ? `${label}, ${subtitle}` : label} accessibilityState={expanded === undefined ? undefined : { expanded }} onPress={onPress} className={`min-h-16 flex-row items-center gap-2 px-3 py-2 active:bg-surface-soft ${divided ? "border-t border-border" : ""}`}>
    <Icon size={17} color={colors.primary} />
    <View className="min-w-0 flex-1">
      <Text className="font-vietnam text-body-sm text-ink">{label}</Text>
      {subtitle ? <Text className="font-vietnam text-body-sm text-muted">{subtitle}</Text> : null}
    </View>
    <ChevronRight size={14} color={colors.muted} />
  </Pressable>;
}

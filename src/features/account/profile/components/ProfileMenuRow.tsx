import { ChevronRight, type LucideIcon } from "lucide-react-native";
import { Pressable, Text } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";

export function ProfileMenuRow({ label, Icon, onPress }: { label: string; Icon: LucideIcon; onPress: () => void }) {
  const colors = useAppColors();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} className="min-h-12 flex-row items-center gap-2 px-3 py-2 active:bg-surface-soft">
    <Icon size={17} color={colors.primary} /><Text className="min-w-0 flex-1 font-vietnam text-body-sm text-ink">{label}</Text><ChevronRight size={14} color={colors.muted} />
  </Pressable>;
}

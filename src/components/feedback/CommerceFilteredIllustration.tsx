import { ClipboardList, PackageOpen, Search } from "lucide-react-native";
import { View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";

export function CommerceFilteredIllustration() {
  const colors = useAppColors();
  return <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="mb-5 h-40 w-44 items-center justify-center">
    <View className="absolute bottom-2 left-2 right-2 h-28 rounded-full bg-secondary-container/60" />
    <View className="-rotate-6 rounded-md border border-primary/20 bg-surface p-3"><ClipboardList size={82} color={colors.primary} strokeWidth={1.2} /></View>
    <View className="absolute bottom-2 right-2 rounded-md bg-secondary-container p-2"><PackageOpen size={48} color={colors.primary} strokeWidth={1.2} /></View>
    <View className="absolute right-0 top-3 h-12 w-12 items-center justify-center rounded-full border border-primary/20 bg-surface"><Search size={24} color={colors.primary} /></View>
  </View>;
}

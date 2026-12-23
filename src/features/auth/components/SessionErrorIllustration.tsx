import { CloudLightning, Wifi } from "lucide-react-native";
import { View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";

export function SessionErrorIllustration() {
  const colors = useAppColors();

  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="h-64 w-64 items-center justify-center"
    >
      <View className="absolute h-56 w-56 rounded-full border border-primary/10" />
      <View className="absolute h-44 w-44 rounded-full bg-primary-container" />
      <View className="absolute left-7 top-10 h-4 w-4 rounded-full bg-secondary/20" />
      <View className="absolute right-7 top-16 h-2 w-2 rounded-full bg-primary/40" />
      <View className="absolute bottom-8 left-9 h-5 w-5 rounded-full border border-primary/30" />
      <View className="absolute bottom-6 right-8 h-9 w-9 rounded-full border-2 border-dashed border-primary/30" />
      <View className="absolute left-14 top-9 -rotate-12">
        <Wifi size={32} strokeWidth={1.7} color={colors.secondary} />
      </View>
      <CloudLightning
        size={116}
        strokeWidth={1.2}
        color={colors.primary}
        fill={colors.surface}
      />
    </View>
  );
}

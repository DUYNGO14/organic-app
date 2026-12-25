import { useAppColors } from "@/hooks/use-app-colors";
import { Cloud, Compass, Sprout } from "lucide-react-native";
import { View } from "react-native";

export function ErrorIllustration({ variant }: { variant: "not-found" | "server" }) {
  const colors = useAppColors();
  const isNotFound = variant === "not-found";

  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="h-52 w-64 items-center justify-center"
    >
      {isNotFound ? (
        <>
          <View className="absolute left-14 top-3 -rotate-12">
            <Sprout color={colors.primary} size={78} strokeWidth={1.35} />
          </View>
          <View className="mt-10 h-36 w-36 items-center justify-center rounded-full border-2 border-primary/60">
            <View className="absolute h-28 w-28 rounded-full border border-dashed border-secondary/60" />
            <Compass color={colors.primary} size={68} strokeWidth={1.2} />
          </View>
        </>
      ) : (
        <>
          <View className="absolute left-9 top-4">
            <Cloud color={colors.primary} size={88} strokeWidth={1.3} />
          </View>
          <View className="absolute bottom-4 h-20 w-52 items-center justify-center rounded-full border border-secondary/60">
            <View className="absolute h-12 w-36 rounded-full border border-dashed border-secondary/60" />
            <View className="absolute h-5 w-16 rounded-full border border-secondary/60" />
            <View className="absolute right-8 top-1 h-3 w-3 rounded-full bg-rating" />
          </View>
          <View className="absolute bottom-10">
            <Sprout color={colors.primary} size={94} strokeWidth={1.3} />
          </View>
        </>
      )}
    </View>
  );
}

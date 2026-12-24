import { useAppColors } from "@/hooks/use-app-colors";
import type { Product } from "@/types/product";
import { BadgeCheck } from "lucide-react-native";
import { Text, View } from "react-native";

export function ProductInfoBadges({ product }: { product: Product }) {
  const colors = useAppColors();
  if (!product.certificationVerified || !product.certification) return null;
  return (
    <View className="mt-2 flex-row flex-wrap gap-1">
      <View className="flex-row items-center gap-1 rounded bg-secondary-container px-1.5 py-0.5">
        <BadgeCheck size={12} color={colors.onSecondaryContainer} />
        <Text className="font-vietnam text-label-sm text-on-secondary-container">{product.certification}</Text>
      </View>
    </View>
  );
}

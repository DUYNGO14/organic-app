import { useAppColors } from "@/hooks/use-app-colors";
import type { ProductPromotion } from "@/schemas/product-card.schema";
import { Ticket, Truck } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export function ProductCardBenefits({ benefits, onPress }: {
  benefits: ProductPromotion[]; onPress?: (promotion: ProductPromotion) => void;
}) {
  const colors = useAppColors();
  const benefit = benefits[0];
  if (!benefit) return null;
  const needsCondition = benefit.conditional && !benefit.label.toLocaleLowerCase("vi-VN").includes("đến");
  const label = benefit.label + (needsCondition ? " · Có điều kiện" : "");
  const Icon = benefit.type === "shipping" ? Truck : Ticket;
  const content = <View className="max-w-full flex-row items-center gap-1 self-start rounded bg-secondary-container px-1.5 py-0.5">
    <Icon size={10} color={colors.onSecondaryContainer} />
    <Text numberOfLines={1} className="shrink font-vietnam text-card-badge text-on-secondary-container">{label}</Text>
  </View>;
  return benefit.action && onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel={label} className="min-h-12 justify-center"
      onPress={() => onPress(benefit)}>{content}</Pressable>
  ) : content;
}

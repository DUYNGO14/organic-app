import { useAppColors } from "@/hooks/use-app-colors";
import type { ProductPromotion } from "@/schemas/product-card.schema";
import { TicketPercent, Truck, Zap } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { openProductPromotion } from "@/features/products/utils/open-product-promotion";

export function ProductPromotionChip({ promotion }: { promotion: ProductPromotion }) {
  const colors = useAppColors();
  const flash = promotion.type === "flash_sale";
  const Icon = flash ? Zap : promotion.type === "shipping" ? Truck : TicketPercent;
  const actionable = Boolean(promotion.action) || flash;
  return (
    <Pressable accessibilityRole={actionable ? "button" : "text"} disabled={!actionable}
      accessibilityLabel={`Xem ${promotion.label}`} onPress={() => openProductPromotion(promotion)}
      className="min-h-12 justify-center py-1">
      <View className={flash
        ? "flex-row items-center gap-1 rounded-t-lg rounded-b border border-primary bg-primary px-2.5 py-1.5"
        : "flex-row items-center gap-1 rounded-t-lg rounded-b border border-card-border bg-secondary-container px-2.5 py-1.5"}>
        <Icon size={12} color={flash ? colors.onPrimary : colors.onSecondaryContainer} />
        <Text className={flash ? "font-vietnam text-label-sm text-on-primary" : "font-vietnam text-label-sm text-on-secondary-container"}>
          {promotion.label}
        </Text>
      </View>
    </Pressable>
  );
}

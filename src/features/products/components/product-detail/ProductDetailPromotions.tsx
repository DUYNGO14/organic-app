import { useAppColors } from "@/hooks/use-app-colors";
import type { useProductDetailOffers } from "@/features/products/hooks/use-product-detail-offers";
import { LinearGradient } from "expo-linear-gradient";
import { Zap } from "lucide-react-native";
import { ScrollView, Text, View } from "react-native";
import { ProductPromotionChip } from "@/features/products/components/product-detail/ProductPromotionChip";
import { ProductSaleCountdown } from "@/features/products/components/product-detail/ProductSaleCountdown";

export function ProductDetailPromotions({ offers }: { offers: ReturnType<typeof useProductDetailOffers> }) {
  const colors = useAppColors();
  const chips = offers.active.filter((offer) => offer.type !== "discount");
  if (!chips.length) return null;
  return (
    <View testID="product-detail-promotions" className="bg-surface">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 6 }}>
        {chips.map((promotion) => <ProductPromotionChip key={promotion.id} promotion={promotion} />)}
      </ScrollView>
      {offers.flash ? (
        <LinearGradient colors={[colors.primary, colors.commerceAction]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={{ paddingHorizontal: 16, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <View className="shrink gap-1">
            <View className="flex-row items-center gap-1 self-start rounded bg-voucher-lime px-1.5 py-0.5">
              <Zap size={10} color={colors.onVoucherLime} fill={colors.onVoucherLime} />
              <Text className="font-vietnam text-card-badge text-on-voucher-lime">FLASH SALE</Text>
            </View>
            <Text className="font-vietnam text-body-emphasis text-on-primary">
              {offers.discount ? `Giảm ${offers.discount}%` : "Ưu đãi đang diễn ra"}
            </Text>
          </View>
          {offers.secondsRemaining !== undefined ? (
            <View className="items-end gap-1 rounded bg-primary px-2 py-1">
              <Text className="font-vietnam text-label-sm text-on-primary">Kết thúc trong</Text>
              <ProductSaleCountdown seconds={offers.secondsRemaining} />
            </View>
          ) : null}
        </LinearGradient>
      ) : null}
    </View>
  );
}

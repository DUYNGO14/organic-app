import { HomeFlashSaleCard } from "@/features/home/components/HomeFlashSaleCard";
import { HomeSaleCountdown } from "@/features/home/components/HomeSaleCountdown";
import type { HomeContent } from "@/features/home/schemas/home.schema";
import { useAppColors } from "@/hooks/use-app-colors";
import { useCountdown } from "@/hooks/use-countdown";
import { usePromotionTime } from "@/hooks/use-promotion-time";
import { isFlashSaleProduct, selectProductPromotions } from "@/utils/promotions/product-card-promotions";
import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import { ChevronRight, Zap } from "lucide-react-native";
import { useCallback, useState } from "react";
import { Pressable, Text, View, type LayoutChangeEvent } from "react-native";

export function HomeOffers({ offers, flashSale }: Pick<HomeContent, "offers" | "flashSale">) {
  const [heights, setHeights] = useState<Record<string, number>>({});
  const measureCard = useCallback((id: string, event: LayoutChangeEvent) => {
    const measured = Math.ceil(event.nativeEvent.layout.height);
    setHeights((previous) => previous[id] === measured ? previous : { ...previous, [id]: measured });
  }, []);
  const colors = useAppColors();
  const now = usePromotionTime();
  const activeSale = Boolean(flashSale && flashSale.startsAt <= now && now < flashSale.endsAt);
  const { remainingSeconds } = useCountdown(activeSale ? flashSale!.endsAt : null);
  const products = offers.filter((product) => activeSale ? isFlashSaleProduct(product, now)
    : product.available && selectProductPromotions(product, now).discount > 0);
  if(!products.length) return null;
  return (
    <View testID="home-flash-sale" className="-mx-2.5 mt-3 bg-surface px-4 pb-3">
      <View className="min-h-12 flex-row flex-wrap items-center justify-between gap-1">
        <View className="flex-row items-center gap-1.5">
          <View className="flex-row items-center gap-1">
            <Zap size={14} color={colors.danger} fill={colors.danger} />
            <Text className="font-vietnam text-card-title text-danger">{activeSale ? "FLASH SALE" : "ƯU ĐÃI"}</Text>
          </View>
          {activeSale ? <HomeSaleCountdown seconds={remainingSeconds ?? 0} /> : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Xem tất cả Flash Sale"
          onPress={() => router.push({ pathname: "/products", params: activeSale ? { collection: "flash-sale" } : {} })}
          className="min-h-12 flex-row items-center gap-0.5 pl-1">
          <Text className="font-vietnam text-card-label text-primary">Xem tất cả</Text>
          <ChevronRight size={12} color={colors.primary} />
        </Pressable>
      </View>
      <View style={{ height: Math.max(0, ...products.map((product) => heights[product.id] ?? 0)) || 196 }}>
        <FlashList horizontal data={products} keyExtractor={(item) => item.id} showsHorizontalScrollIndicator={false}
          ItemSeparatorComponent={OfferSeparator}
          renderItem={({ item }) => <HomeFlashSaleCard product={item} onLayout={(event) => measureCard(item.id, event)} />} />
      </View>
    </View>
  );
}

function OfferSeparator() { return <View className="w-2" />; }

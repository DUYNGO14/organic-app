import { matchesSearch } from "@/features/products/utils/search-text";
import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

export function SearchShopMatches({ query, shopId }: { query: string; shopId?: string }) {
  const shops = shopId ? marketplaceShops.filter((shop) => shop.id === shopId)
    : query.trim() ? marketplaceShops.filter((shop) => matchesSearch(shop.name, query)) : [];
  if(!shops.length) return null;
  return <View className="px-4">
    {shops.slice(0, 3).map((shop) => <Pressable key={shop.id} accessibilityRole="button" className="min-h-12 justify-center"
      onPress={() => router.push({ pathname: "/shop/[shopId]", params: { shopId: shop.id } })}>
      <Text className="font-vietnam text-body-sm text-primary">{shopId ? "Đang tìm trong" : "Gian hàng"} · {shop.name} ›</Text>
    </Pressable>)}
  </View>;
}

import { matchesSearch } from "@/features/products/utils/search-text";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";
import { productShopId } from "@/utils/products/purchasable-product";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

export function SearchSuggestions({ query, shopId, onSubmit }: { query: string; shopId?: string; onSubmit: (query: string) => void }) {
  const [debounced, setDebounced] = useState(query);
  useEffect(() => { const timer = setTimeout(() => setDebounced(query), 250); return () => clearTimeout(timer); }, [query]);
  const products = catalogProducts.filter((product) => (!shopId || productShopId(product) === shopId) && matchesSearch(product.name, debounced)).slice(0, 5);
  const shops = shopId ? [] : marketplaceShops.filter((shop) => matchesSearch(shop.name, debounced)).slice(0, 2);
  return (
    <View className="gap-2">
      <Text className="font-vietnam text-body-emphasis text-ink">Gợi ý tìm kiếm</Text>
      {products.map((product) => <Pressable key={product.id} accessibilityRole="button" className="min-h-12 justify-center border-b border-border py-2" onPress={() => onSubmit(product.name)}>
        <Text className="font-vietnam text-body-md text-ink">{product.name}</Text></Pressable>)}
      {shops.map((shop) => <Pressable key={shop.id} accessibilityRole="button" className="min-h-12 justify-center border-b border-border py-2" onPress={() => router.push({ pathname: "/shop/[shopId]", params: { shopId: shop.id } })}>
        <Text className="font-vietnam text-body-md text-primary">Gian hàng · {shop.name}</Text></Pressable>)}
      <Pressable accessibilityRole="button" className="min-h-12 justify-center" onPress={() => onSubmit(query)}><Text className="font-vietnam text-body-emphasis text-primary">Tìm “{query}” →</Text></Pressable>
    </View>
  );
}

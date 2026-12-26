import { StackHeader } from "@/components/layout";
import { BuyerList } from "@/components/product/BuyerList";
import { SearchResultCard } from "@/features/products";
import type { CatalogProduct } from "@/types/product";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ShopFeedHeader } from "@/features/marketplace/components/shop/ShopFeedHeader";
import { ShopTopBar } from "@/features/marketplace/components/shop/ShopTopBar";
import { ShopInfoPanel } from "@/features/marketplace/components/shop/ShopInfoPanel";
import type { ShopTab } from "@/features/marketplace/components/shop/ShopTabs";
import { useShopProfile } from "@/features/marketplace/hooks/use-shop-profile";

function renderProduct({ item }: { item: CatalogProduct }) {
  return <View className="px-1"><SearchResultCard product={item} /></View>;
}

export function ShopScreen() {
  const { shopId } = useLocalSearchParams<{ shopId: string }>();
  return <ShopContent key={shopId} shopId={shopId} />;
}

function ShopContent({ shopId }: { shopId: string }) {
  const profile = useShopProfile(shopId);
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<ShopTab>("home");
  const [category, setCategory] = useState<string | null>(null);
  const [panel, setPanel] = useState<"support" | "more" | null>(null);
  function selectTab(next: ShopTab) {
    if (next === "reviews") { router.push({ pathname: "/shop-reviews/[shopId]", params: { shopId } }); return; }
    setCategory(null);
    setTab(next);
  }
  const products = tab === "home" || tab === "products" ? profile.products.filter((product) => !category || product.categoryIds.includes(category)) : [];
  return <SafeAreaView testID="shop-screen" nativeID={`shop-${shopId}`} className="flex-1 bg-surface" edges={["top", "bottom", "left", "right"]}>
    {!profile.shop ? <><StackHeader title="Gian hàng" /><Text className="p-6 font-vietnam text-body-md text-muted">Gian hàng không tồn tại.</Text></> : <>
      <ShopTopBar shop={profile.shop} onSupport={() => setPanel("support")} onMore={() => setPanel("more")} />
      <BuyerList data={products} numColumns={width >= 640 ? 3 : 2} resetKey={JSON.stringify([tab, category])}
        keyExtractor={(product) => product.id} renderItem={renderProduct} contentContainerStyle={{ paddingBottom: 24 }}
        ListHeaderComponent={<ShopFeedHeader profile={profile} tab={tab} onTab={selectTab} onSupport={() => setPanel("support")}
          onCategory={(id) => { setCategory(id); setTab("products"); }} />}
        ListEmptyComponent={tab === "home" || tab === "products" ? <Text className="p-6 text-center font-vietnam text-body-sm text-muted">Chưa có sản phẩm trong danh mục này.</Text> : null} />
      {panel ? <ShopInfoPanel shop={profile.shop} support={panel === "support"} onClose={() => setPanel(null)} /> : null}
    </>}
  </SafeAreaView>;
}

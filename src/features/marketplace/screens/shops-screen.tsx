import { BuyerList } from "@/components/product/BuyerList";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ShopDirectoryCard } from "@/features/marketplace/components/shop/ShopDirectoryCard";
import { ShopDirectoryContact } from "@/features/marketplace/components/shop/ShopDirectoryContact";
import { ShopDirectoryFeedHeader } from "@/features/marketplace/components/shop/ShopDirectoryFeedHeader";
import { ShopDirectoryHeader } from "@/features/marketplace/components/shop/ShopDirectoryHeader";
import { ShopDirectorySearch } from "@/features/marketplace/components/shop/ShopDirectorySearch";
import { useShopDirectory, type ShopDirectoryEntry } from "@/features/marketplace/hooks/use-shop-directory";

function renderShop({ item }: { item: ShopDirectoryEntry }) {
  return <ShopDirectoryCard entry={item} />;
}

export function ShopsScreen() {
  const state = useShopDirectory();
  const [contact, setContact] = useState(false);
  return <SafeAreaView testID="shop-directory-screen" className="flex-1 bg-surface-soft" edges={["top", "bottom", "left", "right"]}>
    <ShopDirectoryHeader onChat={() => setContact(true)} />
    <ShopDirectorySearch state={state} />
    <BuyerList data={state.entries} keyExtractor={(entry) => entry.shop.id} renderItem={renderShop} keyboardShouldPersistTaps="handled"
      resetKey={JSON.stringify([state.query, state.region, state.sort])} contentContainerStyle={{ paddingBottom: 24 }}
      ListHeaderComponent={<ShopDirectoryFeedHeader state={state} />}
      ListEmptyComponent={<View className="items-center gap-3 p-8">
        <Text className="text-center font-vietnam text-body-sm text-muted">Không tìm thấy gian hàng phù hợp. Thử từ khóa hoặc khu vực khác.</Text>
        <Pressable accessibilityRole="button" onPress={() => { state.setQuery(""); state.setRegion("all"); }} className="min-h-12 justify-center rounded border border-primary px-4">
          <Text className="font-vietnam text-label-sm text-primary">Xóa bộ lọc</Text>
        </Pressable>
      </View>} />
    {contact ? <ShopDirectoryContact onClose={() => setContact(false)} /> : null}
  </SafeAreaView>;
}

import { ArrowDownUp } from "lucide-react-native";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import { shopDirectorySorts, type useShopDirectory } from "@/features/marketplace/hooks/use-shop-directory";
import { ShopFeaturedCard } from "@/features/marketplace/components/shop/ShopFeaturedCard";

export function ShopDirectoryFeedHeader({ state }: { state: ReturnType<typeof useShopDirectory> }) {
  const colors = useAppColors();
  return <View>
    {state.featured.length ? <View className="mb-2 gap-3 border-b border-card-border bg-surface py-3">
      <Text accessibilityRole="header" className="px-3 font-vietnam text-label-sm text-ink">Gian hàng nổi bật</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
        {state.featured.map((entry) => <ShopFeaturedCard key={entry.shop.id} entry={entry} />)}
      </ScrollView>
    </View> : null}
    <View className="flex-row flex-wrap items-center justify-between gap-1 px-3">
      <Text testID="shop-directory-count" accessibilityRole="header" className="font-vietnam text-label-sm text-ink">Tất cả gian hàng ({state.entries.length})</Text>
      <Pressable testID="shop-directory-sort" accessibilityRole="button" accessibilityLabel={`Sắp xếp: ${shopDirectorySorts[state.sort]}`}
        onPress={() => state.setSort((state.sort + 1) % shopDirectorySorts.length)} className="min-h-12 flex-row items-center gap-1">
        <Text className="font-vietnam text-card-label text-muted">{shopDirectorySorts[state.sort]}</Text><ArrowDownUp size={13} color={colors.muted} />
      </Pressable>
    </View>
  </View>;
}

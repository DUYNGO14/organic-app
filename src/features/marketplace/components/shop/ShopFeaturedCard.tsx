import { router } from "expo-router";
import { MapPin, Star } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import type { ShopDirectoryEntry } from "@/features/marketplace/hooks/use-shop-directory";
import { ShopAvatar } from "@/features/marketplace/components/shop/ShopAvatar";

export function ShopFeaturedCard({ entry }: { entry: ShopDirectoryEntry }) {
  const colors = useAppColors();
  return <Pressable accessibilityRole="button" accessibilityLabel={`Ghé xem ${entry.shop.name}`}
    onPress={() => router.push({ pathname: "/shop/[shopId]", params: { shopId: entry.shop.id } })}
    className="w-64 gap-2 rounded-md border border-card-border bg-surface p-3">
    <View className="flex-row gap-2"><ShopAvatar organic={entry.products.some((product) => product.kind === "food")} />
      <View className="min-w-0 flex-1 gap-1">
        <Text numberOfLines={1} className="font-vietnam text-card-title text-ink">{entry.shop.name}</Text>
        <View className="flex-row items-center gap-1">{entry.summary.total ? <Star size={11} color={colors.rating} fill={colors.rating} /> : null}
          <Text className="font-vietnam text-card-meta text-muted">{entry.summary.total ? `${entry.summary.rating.toFixed(1)} · ${entry.summary.total} đánh giá` : "Gian hàng mới"}</Text></View>
        <View className="flex-row items-center gap-1"><MapPin size={11} color={colors.muted} /><Text numberOfLines={1} className="flex-1 font-vietnam text-card-meta text-muted">{entry.shop.location}</Text></View>
      </View>
    </View>
    <View className="flex-row items-center justify-between gap-2">
      <Text className="font-vietnam text-card-meta text-muted">{entry.products.length} sản phẩm</Text>
      <Text className="font-vietnam text-card-label text-primary">Ghé xem ›</Text>
    </View>
  </Pressable>;
}

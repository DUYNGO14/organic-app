import { Text, View } from "react-native";
import { Star } from "lucide-react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import type { ShopDirectoryEntry } from "@/features/marketplace/hooks/use-shop-directory";

export function ShopDirectoryMetrics({ entry }: { entry: ShopDirectoryEntry }) {
  const colors = useAppColors();
  return <View className="my-2 flex-row">
    <View className="flex-1 border-r border-card-border pr-2">
      <View className="flex-row items-center gap-1">{entry.summary.total ? <Star size={12} color={colors.rating} fill={colors.rating} /> : null}
        <Text className="font-vietnam text-label-sm text-ink">{entry.summary.total ? entry.summary.rating.toFixed(1) : "Mới"}</Text></View>
      <Text className="mt-1 font-vietnam text-card-meta text-muted">{entry.summary.total} đánh giá</Text>
    </View>
    <View className="flex-1 border-r border-card-border px-3">
      <Text className="font-vietnam text-label-sm text-ink">{entry.products.length}</Text>
      <Text className="mt-1 font-vietnam text-card-meta text-muted">Sản phẩm</Text>
    </View>
    <View className="flex-1 pl-3">
      <Text className="font-vietnam text-label-sm text-ink">{entry.followers?.toLocaleString("vi-VN") ?? "—"}</Text>
      <Text className="mt-1 font-vietnam text-card-meta text-muted">Người theo dõi</Text>
    </View>
  </View>;
}

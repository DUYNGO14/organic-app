import { Pressable, ScrollView, Text, View } from "react-native";
import type { summarizeShopReviews } from "@/features/marketplace/utils/shop-review-summary";
import { ShopStars } from "@/features/marketplace/components/shop/ShopStars";

export function ShopRatingSummary({ summary, tag, onTag }: {
  summary: ReturnType<typeof summarizeShopReviews>; tag: string | null; onTag: (tag: string | null) => void;
}) {
  return <View className="mx-3 mt-3 rounded border border-card-border bg-surface p-3">
    <View className="flex-row items-center gap-4">
      <View className="items-center gap-1 border-r border-card-border pr-4">
        <Text className="font-vietnam text-headline-lg text-primary">{summary.total ? summary.rating.toFixed(1) : "—"}<Text className="font-vietnam text-body-sm text-muted"> /5</Text></Text>
        <ShopStars rating={summary.rating} />
        <Text className="font-vietnam text-card-meta text-muted">{summary.total.toLocaleString("vi-VN")} đánh giá</Text>
      </View>
      <View className="min-w-0 flex-1 gap-1">
        {summary.distribution.map((row) => <View key={row.stars} className="flex-row items-center gap-1">
          <Text className="w-5 font-vietnam text-card-meta text-muted">{row.stars} ★</Text>
          <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container">
            <View className="h-full rounded-full bg-commerce-action" style={{ width: `${row.percent}%` }} />
          </View>
          <Text className="w-8 text-right font-vietnam text-card-meta text-muted">{row.percent}%</Text>
        </View>)}
      </View>
    </View>
    {summary.tags.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingTop: 8 }}>
      {summary.tags.map((item) => <Pressable key={item.label} accessibilityRole="button" aria-pressed={tag === item.label}
        onPress={() => onTag(tag === item.label ? null : item.label)} className="min-h-12 justify-center">
        <View className={tag === item.label ? "rounded border border-primary bg-secondary-container px-2 py-1" : "rounded bg-secondary-container px-2 py-1"}>
          <Text className="font-vietnam text-card-label text-on-secondary-container">{item.label} ({item.count})</Text>
        </View>
      </Pressable>)}
    </ScrollView> : null}
  </View>;
}

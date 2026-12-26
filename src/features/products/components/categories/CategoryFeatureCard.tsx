import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ArrowRight, Sprout } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import type { CategoryDiscoveryItem } from "@/features/products/hooks/use-category-discovery";
import { categoryGroupParams } from "@/features/products/utils/category-discovery";
import { SearchPhoto } from "@/features/products/components/search/SearchPhoto";

export function CategoryFeatureCard({ group, height = 144, compact = false, cta = false }: {
  group: CategoryDiscoveryItem; height?: number; compact?: boolean; cta?: boolean;
}) {
  const colors = useAppColors();
  return <Pressable testID={`category-feature-${group.id}`} accessibilityRole="button" accessibilityLabel={`Khám phá ${group.title}, ${group.count} sản phẩm`}
    onPress={() => router.push({ pathname: "/search/results", params: categoryGroupParams(group) })}
    className="overflow-hidden rounded-lg border border-card-border bg-surface-container" style={{ minHeight: height }}>
    <View style={StyleSheet.absoluteFill}><SearchPhoto image={group.image} label={group.title} /></View>
    <LinearGradient pointerEvents="none" colors={[`${colors.photoScrim}00`, `${colors.photoScrim}33`, `${colors.photoScrim}F2`]}
      locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />
    <View className="justify-between gap-3 p-3" style={{ minHeight: height }}>
      <View className="min-h-5 items-end">
        {group.badge ? <View className="max-w-full flex-row items-center gap-1 rounded-full bg-surface px-2 py-1">
          <Sprout size={11} color={colors.primary} /><Text numberOfLines={1} className="shrink font-vietnam text-card-meta text-primary">{group.badge}</Text>
        </View> : null}
      </View>
      <View className="gap-1">
        <Text className={compact ? "font-vietnam text-label-sm text-on-photo" : "font-vietnam text-body-emphasis text-on-photo"}>{group.title}</Text>
        {!compact ? <Text className="font-vietnam text-card-meta text-on-photo">{group.description}</Text> : null}
        <View className="flex-row items-center justify-between gap-2">
          <Text className="shrink font-vietnam text-card-meta text-on-photo">{group.count ? `${group.count} sản phẩm` : "Khám phá danh mục"}</Text>
          {cta ? <View className="flex-row items-center gap-1 rounded-full border border-on-photo/40 bg-on-photo/15 px-2 py-1">
            <Text className="font-vietnam text-card-label text-on-photo">Xem ngay</Text><ArrowRight size={13} color={colors.onPhoto} />
          </View> : null}
        </View>
      </View>
    </View>
  </Pressable>;
}

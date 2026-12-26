import { CategoryFeatureCard } from "@/features/products/components/categories/CategoryFeatureCard";
import type { CategoryDiscoveryItem } from "@/features/products/hooks/use-category-discovery";
import { productCategories } from "@/fixtures/products/categories.data";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

export function CategorySelectedGroup({ group }: { group: CategoryDiscoveryItem }) {
  const children = productCategories.filter((category) => group.categoryIds.includes(category.id));
  return <View testID="category-selected-group" className="gap-4 px-3 py-3">
    <CategoryFeatureCard group={group} height={192} cta />
    {!group.query ? <View className="gap-3">
      <Text accessibilityRole="header" className="font-vietnam text-label-sm text-ink">Khám phá theo danh mục</Text>
      <View className="flex-row flex-wrap gap-2">
        {children.map((category) => <Pressable key={category.id} accessibilityRole="button" accessibilityLabel={`Xem danh mục ${category.label}`}
          onPress={() => router.push({ pathname: "/search/results", params: { categoryId: category.id } })}
          className="min-h-12 justify-center rounded border border-card-border bg-surface px-3">
          <Text className="font-vietnam text-body-sm text-primary">{category.label} ›</Text>
        </Pressable>)}
      </View>
    </View> : null}
    {!group.count ? <Text className="font-vietnam text-body-sm text-muted">Danh mục đang được cập nhật. Bạn có thể khám phá các nhóm hàng khác.</Text> : null}
  </View>;
}

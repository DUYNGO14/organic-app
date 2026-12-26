import { Text, View } from "react-native";
import type { CategoryDiscoveryItem } from "@/features/products/hooks/use-category-discovery";
import { CategoryFeatureCard } from "@/features/products/components/categories/CategoryFeatureCard";

export function CategoryMosaic({ groups }: { groups: CategoryDiscoveryItem[] }) {
  const [vegetables, fruits, grains, meat, specialty, combo, ...other] = groups;
  return <View className="gap-3 px-3 pb-4 pt-2">
    <CategoryFeatureCard group={vegetables} height={144} cta />
    <CategoryFeatureCard group={fruits} height={112} />
    <View className="flex-row items-stretch gap-3">
      <View className="flex-1"><CategoryFeatureCard group={grains} height={236} compact /></View>
      <View className="flex-1 gap-3">
        <CategoryFeatureCard group={meat} height={112} compact />
        <CategoryFeatureCard group={specialty} height={112} compact />
      </View>
    </View>
    <CategoryFeatureCard group={combo} height={112} />
    <Text accessibilityRole="header" className="pt-3 font-vietnam text-label-lg text-ink">Khám phá thêm ngành hàng</Text>
    <View className="flex-row flex-wrap gap-y-3">
      {other.map((group, index) => <View key={group.id} className="w-1/2" style={{ paddingLeft: index % 2 ? 6 : 0, paddingRight: index % 2 ? 0 : 6 }}>
        <CategoryFeatureCard group={group} height={144} compact />
      </View>)}
    </View>
  </View>;
}

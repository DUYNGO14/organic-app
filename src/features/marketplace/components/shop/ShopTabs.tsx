import { Pressable, ScrollView, Text } from "react-native";

export type ShopTab = "home" | "products" | "categories" | "reviews" | "stories";
const tabs: { id: ShopTab; label: string }[] = [
  { id: "home", label: "Trang chủ" }, { id: "products", label: "Sản phẩm" }, { id: "categories", label: "Danh mục" },
  { id: "reviews", label: "Đánh giá" }, { id: "stories", label: "Thông tin shop" },
];
export function ShopTabs({ active, productCount, onSelect }: { active: ShopTab; productCount: number; onSelect: (tab: ShopTab) => void }) {
  return <ScrollView horizontal accessibilityRole="tablist" showsHorizontalScrollIndicator={false} className="border-y border-card-border bg-surface"
    contentContainerStyle={{ paddingHorizontal: 8 }}>
    {tabs.map((tab) => <Pressable key={tab.id} testID={`shop-tab-${tab.id}`} accessibilityRole="tab" aria-selected={active === tab.id}
      onPress={() => onSelect(tab.id)} className={active === tab.id ? "min-h-12 items-center justify-center border-b-2 border-primary px-3" : "min-h-12 items-center justify-center px-3"}>
      <Text className={active === tab.id ? "font-vietnam text-label-sm text-primary" : "font-vietnam text-label-sm text-ink"}>{tab.label}</Text>
      {tab.id === "products" ? <Text className="font-vietnam text-card-meta text-muted">({productCount})</Text> : null}
    </Pressable>)}
  </ScrollView>;
}

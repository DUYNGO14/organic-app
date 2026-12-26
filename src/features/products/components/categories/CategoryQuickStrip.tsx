import { ScrollView } from "react-native";
import type { CategoryDiscoveryState } from "@/features/products/hooks/use-category-discovery";
import { CategoryQuickItem } from "@/features/products/components/categories/CategoryQuickItem";

export function CategoryQuickStrip({ state }: { state: CategoryDiscoveryState }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 8, gap: 4 }}>
    <CategoryQuickItem id="all" label={"Dành cho\nbạn"} image="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=120&q=80"
      selected={state.selected === "all"} onSelect={() => state.setSelected("all")} />
    {state.groups.map((group) => <CategoryQuickItem key={group.id} id={group.id} label={group.label} image={group.image}
      selected={state.selected === group.id} onSelect={() => state.setSelected(group.id)} />)}
  </ScrollView>;
}

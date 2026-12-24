import { Redirect, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, type ComponentRef } from "react";
import { Platform, ScrollView, View } from "react-native";
import { CategoryMosaic } from "../components/categories/CategoryMosaic";
import { CategoryPickerSheet } from "../components/categories/CategoryPickerSheet";
import { CategoryQuickStrip } from "../components/categories/CategoryQuickStrip";
import { CategorySelectedGroup } from "../components/categories/CategorySelectedGroup";
import { CategoryToolbar } from "../components/categories/CategoryToolbar";
import { useCategoryDiscovery } from "../hooks/use-category-discovery";

export function CategoriesScreen() {
  const params = useLocalSearchParams<{ categoryId?: string | string[]; query?: string | string[]; resetId?: string }>();
  const categoryId = Array.isArray(params.categoryId) ? params.categoryId[0] : params.categoryId;
  const query = (Array.isArray(params.query) ? params.query[0] : params.query)?.trim();
  if (query) return <Redirect href={{ pathname: "/search/results", params: { q: query, categoryId: categoryId ?? "" } }} />;
  return <CategoryContent key={JSON.stringify([categoryId, params.resetId])} initialCategoryId={categoryId} />;
}

function CategoryContent({ initialCategoryId }: { initialCategoryId?: string }) {
  const state = useCategoryDiscovery(initialCategoryId);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [state.selected]);
  return <View testID="category-discovery-screen" className="flex-1 bg-surface-soft">
    <CategoryToolbar onFilter={() => state.setFilterOpen(true)} />
    <ScrollView ref={scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Platform.OS === "android" ? 112 : 80 }}>
      <CategoryQuickStrip state={state} />
      {state.active ? <CategorySelectedGroup group={state.active} /> : <CategoryMosaic groups={state.groups} />}
    </ScrollView>
    {state.filterOpen ? <CategoryPickerSheet state={state} /> : null}
  </View>;
}

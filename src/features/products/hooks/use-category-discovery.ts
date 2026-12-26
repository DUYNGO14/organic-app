import { categoryGroupProducts } from "@/features/products/utils/category-discovery";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import { categoryDiscoveryGroups } from "@/fixtures/products/category-discovery.data";
import { useMemo, useState } from "react";

export function useCategoryDiscovery(initialCategoryId?: string) {
  const [selected, setSelected] = useState(() => categoryDiscoveryGroups.find((group) => !group.query && group.categoryIds.includes(initialCategoryId ?? ""))?.id ?? "all");
  const [filterOpen, setFilterOpen] = useState(false);
  const groups = useMemo(() => categoryDiscoveryGroups.map((group) => ({ ...group, count: categoryGroupProducts(catalogProducts, group).length })), []);
  return {
    groups, selected, setSelected, filterOpen, setFilterOpen,
    active: groups.find((group) => group.id === selected)
  };
}
export type CategoryDiscoveryState = ReturnType<typeof useCategoryDiscovery>;
export type CategoryDiscoveryItem = CategoryDiscoveryState["groups"][number];

import { useMemo, useState } from "react";
import { catalogProducts } from "../api/fixtures/catalog.data";
import { categoryDiscoveryGroups } from "../api/fixtures/category-discovery.data";
import { categoryGroupProducts } from "../utils/category-discovery";

export function useCategoryDiscovery(initialCategoryId?: string) {
  const [selected, setSelected] = useState(() => categoryDiscoveryGroups.find((group) => !group.query && group.categoryIds.includes(initialCategoryId ?? ""))?.id ?? "all");
  const [filterOpen, setFilterOpen] = useState(false);
  const groups = useMemo(() => categoryDiscoveryGroups.map((group) => ({ ...group, count: categoryGroupProducts(catalogProducts, group).length })), []);
  return { groups, selected, setSelected, filterOpen, setFilterOpen,
    active: groups.find((group) => group.id === selected) };
}
export type CategoryDiscoveryState = ReturnType<typeof useCategoryDiscovery>;
export type CategoryDiscoveryItem = CategoryDiscoveryState["groups"][number];

import type { CatalogProduct } from "@/types/product";
import type { CategoryDiscoveryGroup } from "../api/fixtures/category-discovery.data";
import { matchesSearch } from "./search-text";

export function categoryGroupProducts(products: CatalogProduct[], group: CategoryDiscoveryGroup) {
  return products.filter((product) => product.categoryIds.some((id) => group.categoryIds.includes(id))
    && (!group.query || matchesSearch(`${product.name} ${product.subtitle}`, group.query)));
}

export function categoryGroupParams(group: CategoryDiscoveryGroup) {
  return { categoryId: group.categoryIds.join(","), q: group.query ?? "" };
}

import { matchesSearch } from "@/features/products/utils/search-text";
import { type CategoryDiscoveryGroup } from "@/fixtures/products/category-discovery.data";
import type { CatalogProduct } from "@/types/product";

export function categoryGroupProducts(products: CatalogProduct[], group: CategoryDiscoveryGroup) {
  return products.filter((product) => product.categoryIds.some((id) => group.categoryIds.includes(id))
    && (!group.query || matchesSearch(`${product.name} ${product.subtitle}`, group.query)));
}

export function categoryGroupParams(group: CategoryDiscoveryGroup) {
  return { categoryId: group.categoryIds.join(","), q: group.query ?? "" };
}

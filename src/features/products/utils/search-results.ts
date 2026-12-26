import type { ProductFilters } from "@/features/products/product-filters";
import { matchesSearch, searchText } from "@/features/products/utils/search-text";
import type { CatalogProduct } from "@/types/product";
import { toProductCardModel } from "@/utils/products/product-card-model";
import { canCompareProductPrice } from "@/utils/promotions/product-card-promotions";

export type SearchSort = "relevant" | "sold" | "new" | "price-asc" | "price-desc";
export function selectSearchResults(source: CatalogProduct[], query: string, filters: ProductFilters,
  sort: SearchSort, quick: string[], now: number, shopId?: string) {
  const products = source.filter((product) => {
    const card = toProductCardModel(product);
    const price = card.price;
    return (!shopId || product.shopId === shopId)
      && matchesSearch(`${product.name} ${product.subtitle} ${product.origin} ${product.certification ?? ""} ${card.shopName ?? ""}`, query)
      && (!filters.categoryIds.length || filters.categoryIds.some((id) => product.categoryIds.includes(id)))
      && (!filters.certifications.length || filters.certifications.includes(card.certification ?? ""))
      && (!quick.includes("fast") || (product.deliveryHours !== undefined && product.deliveryHours <= 2))
      && (!quick.includes("sale") || canCompareProductPrice(card, now))
      && (filters.season === "all" || product.seasonTags.includes(filters.season))
      && (!filters.priceBand || (filters.priceBand === "under-25" ? price < 25000 : filters.priceBand === "25-50" ? price >= 25000 && price <= 50000
        : filters.priceBand === "50-100" ? price > 50000 && price <= 100000 : price > 100000));
  });
  return products.sort((a, b) => {
    if(sort === "price-asc" || sort === "price-desc") return (toProductCardModel(a).price - toProductCardModel(b).price) * (sort === "price-asc" ? 1 : -1);
    if(sort === "sold") return (b.soldCount ?? 0) - (a.soldCount ?? 0);
    if(sort === "new") return b.harvestOrder - a.harvestOrder;
    const term = searchText(query);
    return Number(searchText(b.name).includes(term)) - Number(searchText(a.name).includes(term));
  });
}

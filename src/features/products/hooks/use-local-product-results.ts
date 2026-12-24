import { useMemo, useState } from "react";
import { marketplaceShops } from "@/constants/marketplace-shops";
import { catalogProducts } from "../api/fixtures/catalog.data";
import type { ProductSortId } from "../api/products.types";
import { emptyProductFilters, type ProductFilters } from "../product-filters";
import { productShopId } from "../utils/purchasable-product";
import { matchesSearch } from "../utils/search-text";
import { usePromotionTime } from "@/hooks/use-promotion-time";
import { isFlashSaleProduct } from "@/utils/product-card-promotions";
import { toProductCardModel } from "@/utils/product-card-model";

function matchesPrice(price: number, band: ProductFilters["priceBand"]) {
  if (band === "under-25") return price < 25000;
  if (band === "25-50") return price >= 25000 && price <= 50000;
  if (band === "50-100") return price > 50000 && price <= 100000;
  return band !== "over-100" || price > 100000;
}

export function useLocalProductResults(query: string, shopId?: string, categoryId?: string, collection?: "flash-sale") {
  const now = usePromotionTime();
  const [filters, setFilters] = useState<ProductFilters>({ ...emptyProductFilters, categoryIds: categoryId ? [categoryId] : [] });
  const [sort, setSort] = useState<ProductSortId>("harvest");
  const products = useMemo(() => catalogProducts.filter((product) => {
    const shop = marketplaceShops.find((item) => item.id === productShopId(product));
    return (collection !== "flash-sale" || isFlashSaleProduct(toProductCardModel(product), now))
      && (!shopId || shop?.id === shopId)
      && matchesSearch(`${product.name} ${product.subtitle} ${product.origin} ${shop?.name ?? ""}`, query)
      && (!filters.categoryIds.length || product.categoryIds.some((id) => filters.categoryIds.includes(id)))
      && (!filters.certifications.length || filters.certifications.includes(product.certification ?? ""))
      && (filters.season === "all" || product.seasonTags.includes(filters.season))
      && matchesPrice(product.price, filters.priceBand);
  }).sort((a, b) => sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : b.harvestOrder - a.harvestOrder), [query, shopId, collection, filters, sort, now]);
  return { products, filters, setFilters, sort, setSort };
}

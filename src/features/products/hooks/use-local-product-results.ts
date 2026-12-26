import type { ProductSortId } from "@/features/products/api/products.types";
import { emptyProductFilters, type ProductFilters } from "@/features/products/product-filters";
import { matchesSearch } from "@/features/products/utils/search-text";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";
import { usePromotionTime } from "@/hooks/use-promotion-time";
import { toProductCardModel } from "@/utils/products/product-card-model";
import { productShopId } from "@/utils/products/purchasable-product";
import { isFlashSaleProduct } from "@/utils/promotions/product-card-promotions";
import { useMemo, useState } from "react";

function matchesPrice(price: number, band: ProductFilters["priceBand"]) {
  if(band === "under-25") return price < 25000;
  if(band === "25-50") return price >= 25000 && price <= 50000;
  if(band === "50-100") return price > 50000 && price <= 100000;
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

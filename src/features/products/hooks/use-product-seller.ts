import { marketplaceShops } from "@/constants/marketplace-shops";
import type { Product } from "@/types/product";
import { useMemo } from "react";
import { catalogProducts } from "../api/fixtures/catalog.data";
import { productShopId } from "../utils/purchasable-product";

export function useProductSeller(product: Product) {
  const shopId = productShopId(product);
  return useMemo(() => {
    const shop = marketplaceShops.find((item) => item.id === shopId);
    const products = catalogProducts.filter((item) => productShopId(item) === shopId);
    const rated = products.filter((item) => item.rating !== undefined && (item.reviewCount ?? 0) > 0);
    const reviewCount = rated.reduce((sum, item) => sum + item.reviewCount!, 0);
    const rating = reviewCount ? rated.reduce((sum, item) => sum + item.rating! * item.reviewCount!, 0) / reviewCount : undefined;
    return { shop, productCount: products.length, rating, soldCount: products.reduce((sum, item) => sum + (item.soldCount ?? 0), 0) };
  }, [shopId]);
}

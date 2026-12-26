import { summarizeShopReviews } from "@/features/marketplace/utils/shop-review-summary";
import { getShopReviews } from "@/features/marketplace/utils/shop-reviews";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import { productCategories } from "@/fixtures/products/categories.data";
import { buyerVoucherRules } from "@/fixtures/promotions/buyer-vouchers.data";
import { demoVouchers } from "@/fixtures/promotions/vouchers.data";
import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";
import { shopProfileArtwork } from "@/fixtures/shops/shop-profile.data";
import { usePromotionTime } from "@/hooks/use-promotion-time";
import { useMemo } from "react";

export function useShopProfile(shopId: string) {
  const now = usePromotionTime();
  const profile = useMemo(() => {
    const shop = marketplaceShops.find((item) => item.id === shopId);
    const products = catalogProducts.filter((item) => item.shopId === shopId);
    const reviews = getShopReviews(shopId, products);
    const bestSellers = [...products].sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0)).slice(0, 6);
    const categories = productCategories.filter((category) => products.some((product) => product.categoryIds.includes(category.id)));
    return { shop, products, bestSellers, categories, reviews, summary: summarizeShopReviews(reviews), artwork: shopProfileArtwork[shopId] };
  }, [shopId]);
  const vouchers = demoVouchers.filter((voucher) => voucher.startsAt <= now && voucher.expiresAt > now
    && buyerVoucherRules.some((rule) => rule.id === voucher.id && rule.remaining > 0
      && (!rule.shopId || rule.shopId === shopId) && rule.startsAt <= now && rule.expiresAt > now));
  return { ...profile, vouchers: vouchers.slice(0, 5) };
}
export type ShopProfile = ReturnType<typeof useShopProfile>;

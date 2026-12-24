import { useMemo } from "react";
import { marketplaceShops } from "@/constants/marketplace-shops";
import { buyerVoucherRules } from "@/constants/buyer-vouchers";
import { catalogProducts, productCategories } from "@/features/products";
import { demoVouchers } from "@/features/vouchers";
import { usePromotionTime } from "@/hooks/use-promotion-time";
import { shopProfileArtwork } from "../api/fixtures/shop-profile.data";
import { summarizeShopReviews } from "../utils/shop-review-summary";
import { getShopReviews } from "../utils/shop-reviews";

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

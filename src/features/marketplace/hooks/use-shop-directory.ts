import { summarizeShopReviews } from "@/features/marketplace/utils/shop-review-summary";
import { getShopReviews } from "@/features/marketplace/utils/shop-reviews";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import { buyerVoucherRules } from "@/fixtures/promotions/buyer-vouchers.data";
import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";
import { shopProfileArtwork } from "@/fixtures/shops/shop-profile.data";
import { usePromotionTime } from "@/hooks/use-promotion-time";
import { useMemo,useState } from "react";

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLocaleLowerCase("vi-VN").trim();
export const shopDirectorySorts = ["Phổ biến nhất", "Đánh giá cao", "Nhiều sản phẩm"] as const;

function buildDirectory(now: number) {
  return marketplaceShops.map((shop) => {
    const products = catalogProducts.filter((product) => product.shopId === shop.id);
    const summary = summarizeShopReviews(getShopReviews(shop.id, products));
    const voucher = buyerVoucherRules.find((rule) => rule.shopId === shop.id && rule.remaining > 0
      && rule.startsAt <= now && rule.expiresAt > now && rule.claimUntil > now);
    const certificates = [...new Set(products.filter((product) => product.certificationVerified && product.certification).map((product) => product.certification!))];
    return {
      shop, products, summary, voucher, certificates, followers: shopProfileArtwork[shop.id]?.followers,
      region: shop.location.split(",")[0].trim(), sold: products.reduce((sum, product) => sum + (product.soldCount ?? 0), 0),
      previews: [...products].sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0)).slice(0, 3)
    };
  });
}
export type ShopDirectoryEntry = ReturnType<typeof buildDirectory>[number];

export function useShopDirectory() {
  const now = usePromotionTime();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("all");
  const [sort, setSort] = useState(0);
  const entries = useMemo(() => buildDirectory(now), [now]);
  const popular = [...entries].sort((a, b) => b.sold - a.sold);
  const regions = [...new Set(popular.map((entry) => entry.region))].map((label) => ({ label, count: entries.filter((entry) => entry.region === label).length }));
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const visible = entries.filter((entry) => (region === "all" || entry.region === region)
    && terms.every((term) => normalize(`${entry.shop.name} ${entry.shop.location} ${entry.shop.description}`).includes(term)));
  visible.sort((a, b) => (sort === 1 ? b.summary.rating - a.summary.rating : sort === 2 ? b.products.length - a.products.length : b.sold - a.sold) || a.shop.name.localeCompare(b.shop.name, "vi"));
  return {
    query, setQuery, region, setRegion, sort, setSort, regions, entries: visible,
    featured: [...visible].sort((a, b) => b.sold - a.sold).slice(0, 4)
  };
}

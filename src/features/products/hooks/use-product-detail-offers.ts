import { usePromotionTime } from "@/hooks/use-promotion-time";
import type { PackageOption, Product } from "@/types/product";
import { getProductDetailOffers } from "@/features/products/utils/product-detail-offers";

export function useProductDetailOffers(product: Product, pack: PackageOption) {
  const now = usePromotionTime();
  return getProductDetailOffers(product, pack, now);
}

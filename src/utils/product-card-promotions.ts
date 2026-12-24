import type { ProductCardModel, ProductPromotion } from "@/schemas/product-card.schema";

const priority: Record<ProductPromotion["type"], number> = {
  flash_sale: 0, campaign: 1, new: 2, voucher: 3, shipping: 4, discount: 5,
};

export function promotionIsActive(promotion: ProductPromotion, now: number) {
  return (promotion.startsAt === undefined || promotion.startsAt <= now)
    && (promotion.endsAt === undefined || now < promotion.endsAt)
    && (promotion.startsAt === undefined || promotion.endsAt === undefined || promotion.startsAt < promotion.endsAt);
}

export function isFlashSaleProduct(product: ProductCardModel, now: number) {
  return product.available && product.promotions.some((promotion) => promotion.type === "flash_sale" && promotionIsActive(promotion, now));
}

export function canCompareProductPrice(product: ProductCardModel, now: number) {
  const timedDiscounts = product.promotions.filter((promotion) => promotion.type === "discount");
  return product.available && !product.priceFrom && Boolean(product.compareAtPrice && product.compareAtPrice > product.price)
    && (!timedDiscounts.length || timedDiscounts.some((promotion) => promotionIsActive(promotion, now)));
}

export function selectProductPromotions(product: ProductCardModel, now: number) {
  if (!product.available) return { imageLabel: "Hết hàng", discount: 0, benefits: [] as ProductPromotion[] };
  const seen = new Set<string>();
  const active = product.promotions.filter((promotion) => promotionIsActive(promotion, now))
    .sort((a, b) => priority[a.type] - priority[b.type])
    .filter((promotion) => {
      const key = `${promotion.type}:${promotion.label.trim().toLocaleLowerCase("vi-VN")}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  const imageLabel = active.find((item) => ["flash_sale", "campaign", "new"].includes(item.type))?.label;
  const benefits = ["voucher", "shipping"].flatMap((type) => {
    const match = active.find((item) => item.type === type);
    return match ? [match] : [];
  });
  const discount = canCompareProductPrice(product, now)
    ? Math.min(100, Math.floor((product.compareAtPrice! - product.price) * 100 / product.compareAtPrice!)) : 0;
  return { imageLabel, discount, benefits };
}

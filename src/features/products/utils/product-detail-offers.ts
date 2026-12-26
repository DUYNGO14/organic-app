import type { PackageOption, Product } from "@/types/product";
import { toProductCardModel } from "@/utils/products/product-card-model";
import { canCompareProductPrice, promotionIsActive, selectProductPromotions } from "@/utils/promotions/product-card-promotions";

/** A detail price always belongs to the selected SKU, including its own comparison price. */
export function getProductDetailOffers(product: Product, pack: PackageOption, now: number) {
  const model = {
    ...toProductCardModel(product), price: pack.price, compareAtPrice: pack.oldPrice,
    priceFrom: false, available: product.available !== false && pack.stock !== 0,
  };
  const active = model.available ? model.promotions.filter((offer) => promotionIsActive(offer, now)) : [];
  const flash = active.find((offer) => offer.type === "flash_sale");
  return {
    active, flash, available: model.available,
    discount: selectProductPromotions(model, now).discount,
    compareAtPrice: canCompareProductPrice(model, now) ? pack.oldPrice : undefined,
    secondsRemaining: flash?.endsAt !== undefined ? Math.max(0, Math.ceil((flash.endsAt - now) / 1000)) : undefined,
  };
}

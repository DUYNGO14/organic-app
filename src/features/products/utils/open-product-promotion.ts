import type { ProductPromotion } from "@/schemas/product-card.schema";
import { router } from "expo-router";

export function openProductPromotion(promotion: ProductPromotion) {
  const action = promotion.action;
  if (action?.type === "voucher") router.push({ pathname: "/campaign-voucher/[voucherId]", params: { voucherId: action.id } });
  else if (action?.type === "campaign") router.push({ pathname: "/campaign/[campaignId]", params: { campaignId: action.id } });
  else if (action?.type === "shop") router.push({ pathname: "/shop/[shopId]", params: { shopId: action.id } });
  else if (action?.type === "product") router.push({ pathname: "/product/[productId]", params: { productId: action.id } });
  else if (promotion.type === "flash_sale") router.push({ pathname: "/products", params: { collection: "flash-sale" } });
}

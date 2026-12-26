import { buyerVoucherRules } from "@/fixtures/promotions/buyer-vouchers.data";
import type { ProductPromotion } from "@/schemas/product-card.schema";
import { promotionDemoEpoch } from "@/utils/promotions/demo-promotion-clock";

export const demoFlashSale = {
  startsAt: promotionDemoEpoch,
  endsAt: promotionDemoEpoch + 7 * 86_400_000,
};

function voucherPromotion(id: string, type: "voucher" | "shipping", label: string): ProductPromotion {
  const rule = buyerVoucherRules.find((item) => item.id === id)!;
  return {
    id, type, label, conditional: true, startsAt: rule.startsAt, endsAt: rule.expiresAt,
    action: { type: "voucher", id },
  };
}

export const marketplaceDemoPromotions: ProductPromotion[] = [
  { id: "marketplace-flash", type: "flash_sale", label: "Flash Sale", conditional: false, ...demoFlashSale },
  voucherPromotion("organic-welcome", "voucher", "Voucher đến 100k"),
  voucherPromotion("cold-freeship", "shipping", "Hỗ trợ ship đến 25k"),
];

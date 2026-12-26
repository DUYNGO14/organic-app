import type { AppliedVouchers, CartLine, FulfillmentMethod } from "@/features/cart/store/cart.types";
import type { VoucherBuyer } from "@/types/buyer-promotion";
import { buyerPromotionTotals } from "@/utils/promotions/buyer-promotion-totals";

export const WELCOME_VOUCHER = { code: "ORGANICVIET", percent: 25, maxDiscount: 100_000 };
export const CART_VOUCHERS = {
  shipping: [
    { code: "FREESHIP", maxDiscount: 25_000 },
    { code: "SHIP10K", maxDiscount: 10_000 },
  ],
  product: [
    WELCOME_VOUCHER,
    { code: "RAU10", percent: 10, maxDiscount: 30_000 },
  ],
};

export function getCartTotals(
  selectedLines: readonly CartLine[],
  appliedVouchers: AppliedVouchers,
  fulfillment: FulfillmentMethod = "delivery",
  buyer?: VoucherBuyer,
) {
  return buyerPromotionTotals(selectedLines, appliedVouchers, buyer, fulfillment === "pickup");
}

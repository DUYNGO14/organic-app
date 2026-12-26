import { getCartTotals, type AppliedVouchers, type CartLine } from "@/features/cart/public";
import { quoteCart } from "@/features/marketplace/utils/quote";
import type { VoucherBuyer } from "@/types/buyer-promotion";

export function quoteBuyerCart(lines: readonly CartLine[], vouchers: AppliedVouchers, buyer?: VoucherBuyer) {
  const quote = quoteCart(lines);
  const totals = getCartTotals(lines, vouchers, "delivery", buyer);
  quote.groups.forEach((group) => {
    const priced = totals.groups.find((item) => item.shopId === group.shop.id)!;
    group.platformDiscount = priced.platformDiscount;
    group.discount = priced.shopDiscount + priced.shippingDiscount;
    group.total = priced.total;
  });
  return { ...quote, total: totals.total, shopDiscount: totals.discount,
    valid: quote.valid && !totals.errors.length, usedVoucherIds: totals.usedVoucherIds };
}

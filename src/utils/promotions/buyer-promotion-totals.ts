import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";
import type { PromotionLine, VoucherBuyer, VoucherSelection } from "@/types/buyer-promotion";
import { eligibleVoucherLines, voucherAmount, voucherUseReason } from "@/utils/promotions/voucher-eligibility";
import { findVoucherRule } from "@/utils/promotions/voucher-rules";

export function allocateDiscount(total: number, weights: readonly number[]) {
  const base = weights.reduce((sum, value) => sum + value, 0);
  let remaining = Math.min(total, base);
  let remainingBase = base;
  return weights.map((weight) => {
    const amount = remainingBase ? Math.min(weight, Math.floor(remaining * weight / remainingBase)) : 0;
    remaining -= amount;
    remainingBase -= weight;
    return amount;
  });
}

export function buyerPromotionTotals(lines: readonly PromotionLine[], selected: VoucherSelection,
  buyer?: VoucherBuyer, pickup = false, at = Date.now()) {
  const errors: string[] = [], usedVoucherIds: string[] = [];
  const groups = marketplaceShops.map((shop) => {
    const items = lines.filter((line) => line.product.shopId === shop.id);
    return {
      shopId: shop.id, lines: items, subtotal: items.reduce((sum, item) => sum + item.pack.price * item.quantity, 0),
      shipping: pickup ? 0 : shop.shipping, shopDiscount: 0, platformDiscount: 0, shippingDiscount: 0, total: 0
    };
  }).filter((group) => group.lines.length);
  for(const group of groups) {
    const code = selected.shops?.[group.shopId];
    if(code) group.shopDiscount = evaluate(code, "shop", group.lines, group.subtotal, group.shopId);
  }
  const netWeights = groups.map((group) => group.subtotal - group.shopDiscount);
  const platform = selected.product ? evaluate(selected.product, "platform", lines, netWeights.reduce((a, b) => a + b, 0)) : 0;
  const shipping = groups.reduce((sum, group) => sum + group.shipping, 0);
  const shipDiscount = !pickup && selected.shipping ? evaluate(selected.shipping, "shipping", lines, shipping) : 0;
  const platformAmounts = allocateDiscount(platform, netWeights);
  const shipAmounts = allocateDiscount(shipDiscount, groups.map((group) => group.shipping));
  groups.forEach((group, index) => {
    group.platformDiscount = platformAmounts[index];
    group.shippingDiscount = shipAmounts[index];
    group.total = group.subtotal - group.shopDiscount - group.platformDiscount + group.shipping - group.shippingDiscount;
  });
  const shopDiscount = groups.reduce((sum, group) => sum + group.shopDiscount, 0);
  return {
    groups, errors, usedVoucherIds, subtotal: groups.reduce((sum, group) => sum + group.subtotal, 0),
    shopDiscount, platformDiscount: platform, productDiscount: platform + shopDiscount, shipping,
    shippingDiscount: shipDiscount, discount: platform + shopDiscount + shipDiscount,
    productVoucherCode: selected.product ?? undefined, shippingVoucherCode: selected.shipping ?? undefined,
    total: groups.reduce((sum, group) => sum + group.total, 0)
  };

  function evaluate(code: string, issuer: "shop" | "platform" | "shipping", items: readonly PromotionLine[], base: number, shopId?: string) {
    const rule = findVoucherRule(code);
    const reason = !rule || rule.issuer !== issuer || (shopId && rule.shopId !== shopId)
      ? "Mã không hợp lệ cho vị trí này." : voucherUseReason(rule, items, buyer, at);
    if(reason || !rule) { errors.push(`${code}: ${reason}`); return 0; }
    const eligibleBase = eligibleVoucherLines(rule, items).reduce((sum, line) => sum + line.pack.price * line.quantity, 0);
    const amount = voucherAmount(rule, issuer === "shop" ? Math.min(base, eligibleBase) : base);
    if(amount > 0) usedVoucherIds.push(rule.id);
    return amount;
  }
}

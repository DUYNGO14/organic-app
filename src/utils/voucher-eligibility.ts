import type { PromotionLine, VoucherBuyer, VoucherRule } from "@/types/buyer-promotion";

export function claimVoucherReason(rule: VoucherRule, buyer: VoucherBuyer, at = Date.now()) {
  if (!buyer.signedIn) return "Vui lòng đăng nhập để nhận mã.";
  if (buyer.usedIds.includes(rule.id)) return "Voucher đã sử dụng.";
  if (buyer.collectedIds.includes(rule.id)) return "Voucher đã có trong ví.";
  if (at < rule.startsAt) return "Chưa đến thời gian nhận mã.";
  if (at >= rule.claimUntil || at >= rule.expiresAt) return "Đã hết thời gian nhận mã.";
  if (rule.remaining <= 0) return "Voucher đã hết lượt nhận.";
  if (rule.newShopCustomer && buyer.purchasedShopIds.includes(rule.shopId ?? "")) return "Chỉ dành cho khách chưa mua tại shop này.";
  return null;
}

export function eligibleVoucherLines(rule: VoucherRule, lines: readonly PromotionLine[]) {
  return lines.filter(({ product }) => (!rule.shopId || product.shopId === rule.shopId)
    && (!rule.productIds?.length || rule.productIds.includes(product.id)));
}

export function voucherUseReason(rule: VoucherRule, lines: readonly PromotionLine[], buyer?: VoucherBuyer, at = Date.now()) {
  if (at < rule.startsAt) return "Voucher chưa có hiệu lực.";
  if (at >= rule.expiresAt) return "Voucher đã hết hạn.";
  if (buyer && !buyer.signedIn) return "Vui lòng đăng nhập để dùng mã.";
  if (buyer?.usedIds.includes(rule.id)) return "Voucher đã sử dụng.";
  if (buyer && !buyer.collectedIds.includes(rule.id)) return "Hãy nhận mã vào ví trước.";
  const items = eligibleVoucherLines(rule, lines);
  if (!items.length) return "Sản phẩm hoặc shop không thuộc phạm vi voucher.";
  const subtotal = items.reduce((sum, line) => sum + line.pack.price * line.quantity, 0);
  if (subtotal < rule.minimumSpend) return `Chưa đạt đơn tối thiểu ${rule.minimumSpend.toLocaleString("vi-VN")}đ.`;
  return null;
}

export function voucherAmount(rule: VoucherRule, base: number) {
  return Math.max(0, Math.min(base, rule.maxDiscount,
    rule.percent === undefined ? rule.amount ?? 0 : Math.floor(base * rule.percent / 100)));
}

import { buyerVoucherRules } from "@/fixtures/promotions/buyer-vouchers.data";
export function findVoucherRule(codeOrId: string) {
  return buyerVoucherRules.find((voucher) => voucher.code === codeOrId || voucher.id === codeOrId);
}

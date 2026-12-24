import type { VoucherRule } from "@/types/buyer-promotion";
import { promotionDemoEpoch } from "@/utils/demo-promotion-clock";

const day = 86_400_000;
const defaults = {
  startsAt: promotionDemoEpoch - day,
  expiresAt: promotionDemoEpoch + 30 * day,
  claimUntil: promotionDemoEpoch + 30 * day,
  minimumSpend: 0,
  remaining: 500,
};

export const buyerVoucherRules: readonly VoucherRule[] = [
  { ...defaults, id: "organic-welcome", code: "ORGANICVIET", issuer: "platform", percent: 25, maxDiscount: 100_000 },
  { ...defaults, id: "rau-10", code: "RAU10", issuer: "platform", percent: 10, maxDiscount: 30_000,
    expiresAt: promotionDemoEpoch + 10 * day, claimUntil: promotionDemoEpoch + 10 * day },
  { ...defaults, id: "cold-freeship", code: "FREESHIP", issuer: "shipping", amount: 25_000, maxDiscount: 25_000,
    expiresAt: promotionDemoEpoch + 14 * day, claimUntil: promotionDemoEpoch + 14 * day },
  { ...defaults, id: "ship-10k", code: "SHIP10K", issuer: "shipping", amount: 10_000, maxDiscount: 10_000,
    expiresAt: promotionDemoEpoch + 4 * 3_600_000, claimUntil: promotionDemoEpoch + 4 * 3_600_000 },
  { ...defaults, id: "chicken-35", code: "THIENTHAO35", issuer: "shop", shopId: "thien-thao",
    productIds: ["thien-thao-chicken"], percent: 35, maxDiscount: 150_000, newShopCustomer: true },
  { ...defaults, id: "dalat-10", code: "DALAT10", issuer: "shop", shopId: "dalat",
    percent: 10, maxDiscount: 30_000, minimumSpend: 50_000 },
  { ...defaults, id: "sold-out", code: "HETLUOT", issuer: "platform", amount: 20_000,
    maxDiscount: 20_000, remaining: 0 },
];

export function findVoucherRule(codeOrId: string) {
  return buyerVoucherRules.find((voucher) => voucher.code === codeOrId || voucher.id === codeOrId);
}

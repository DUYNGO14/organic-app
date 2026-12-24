import type { VoucherBuyer } from "@/types/buyer-promotion";

export type BuyerWallet = { collectedIds: string[]; usedIds: string[]; purchasedShopIds: string[] };
export const emptyWallet = (): BuyerWallet => ({ collectedIds: [], usedIds: [], purchasedShopIds: [] });
export const sampleBuyerPurchases: Record<string, string[]> = {
  "demo-new-buyer": [],
  "demo-repeat-buyer": ["thien-thao"],
};

export function voucherBuyer(buyerId: string, wallet: BuyerWallet): VoucherBuyer {
  return { ...wallet, signedIn: buyerId !== "guest" };
}

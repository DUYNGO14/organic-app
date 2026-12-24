export type VoucherRule = {
  id: string;
  code: string;
  issuer: "platform" | "shop" | "shipping";
  shopId?: string;
  productIds?: readonly string[];
  percent?: number;
  amount?: number;
  maxDiscount: number;
  minimumSpend: number;
  startsAt: number;
  expiresAt: number;
  claimUntil: number;
  remaining: number;
  newShopCustomer?: boolean;
};

export type VoucherBuyer = {
  signedIn: boolean;
  collectedIds: readonly string[];
  usedIds: readonly string[];
  purchasedShopIds: readonly string[];
};

export type PromotionLine = {
  product: { id: string; shopId?: string };
  pack: { price: number };
  quantity: number;
};

export type VoucherSelection = {
  product: string | null;
  shipping: string | null;
  shops?: Record<string, string | null>;
};


export type VoucherCategory = "shipping" | "discount" | "exclusive";

export type DemoVoucher = {
  id: string;
  code: string;
  category: VoucherCategory;
  label: string;
  title: string;
  summary: string;
  benefit: string;
  minimumOrder: string;
  products: string;
  paymentMethods: string;
  notes: string;
  startsAt: number;
  expiresAt: number;
  claimedPercent?: number;
  cartType?: "shipping" | "product";
};

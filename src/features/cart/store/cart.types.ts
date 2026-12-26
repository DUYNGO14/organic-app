import type { DivisionMode } from "@/features/cart/api/address-divisions";
import type { PackageOption, Product } from "@/types/product";

export type CartLine = { id: string; product: Product; pack: PackageOption; quantity: number; selected: boolean };
export type DeliveryAddress = {
  name: string; phone: string; address: string; province?: string; district?: string;
  ward?: string; divisionMode?: DivisionMode; label?: "home" | "office"; note?: string;
};
export type SavedDeliveryAddress = DeliveryAddress & { id: string };
export type PaymentMethod = "cash" | "momo" | "zalopay" | "vnpay" | "card" | "bank-transfer";
export type FulfillmentMethod = "delivery" | "pickup";
export type VoucherType = "shipping" | "product";
export type AppliedVouchers = Record<VoucherType, string | null> & { shops?: Record<string, string | null> };
export type AddressState = {
  addresses: SavedDeliveryAddress[];
  selectedAddressId: string | null;
  defaultAddressId: string | null;
  paymentMethod: PaymentMethod;
  saveAddress: (address: DeliveryAddress, makeDefault: boolean, id?: string) => string;
  selectAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  removeAddress: (id: string) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
};
export type CartState = AddressState & {
  lines: CartLine[];
  appliedVouchers: AppliedVouchers;
  addProduct: (product: Product, pack?: PackageOption, quantity?: number) => boolean;
  setQuantity: (id: string, quantity: number) => void;
  changeSku: (id: string, skuId: string) => boolean;
  setSelected: (id: string, selected: boolean) => void;
  setAllSelected: (selected: boolean) => void;
  remove: (id: string) => void;
  removeLines: (ids: string[]) => void;
  removeSelected: () => void;
  setAppliedVouchers: (vouchers: AppliedVouchers) => void;
  reset: () => void;
};

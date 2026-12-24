import { create } from "zustand";
import { resolveProductPack } from "@/features/products";
import { addLine, changeLineSku, isAvailable } from "../utils/cart-lines";
import { createAddressState, initialDeliveryState } from "./cart-address";
import type { CartState } from "./cart.types";
export type * from "./cart.types";
export { formatDeliveryAddress, selectDeliveryAddress } from "./cart-address";
export { CART_VOUCHERS, WELCOME_VOUCHER, getCartTotals } from "./cart-totals";
export { isAvailable } from "../utils/cart-lines";

const initialVouchers = { product: null, shipping: null };

export const useCartStore = create<CartState>((set, get, api) => ({
  ...createAddressState(set, get, api),
  lines: [],
  appliedVouchers: initialVouchers,
  addProduct: (product, pack, quantity = 1) => {
    const resolved = resolveProductPack(product, pack);
    const sku = resolved.sku;
    if (!sku) return false;
    const lines = addLine(get().lines, resolved.product, sku, quantity);
    if (!lines) return false;
    set({ lines });
    return true;
  },
  changeSku: (id, skuId) => {
    const lines = changeLineSku(get().lines, id, skuId);
    if (!lines) return false;
    set({ lines });
    return true;
  },
  setQuantity: (id, quantity) => {
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;
    set(({ lines }) => ({ lines: lines.map((line) => {
      const next = { ...line, quantity };
      return line.id === id && isAvailable(next) ? next : line;
    }) }));
  },
  setSelected: (id, selected) => set(({ lines }) => ({
    lines: lines.map((line) => line.id === id ? { ...line, selected: selected && isAvailable(line) } : line),
  })),
  setAllSelected: (selected) => set(({ lines }) => ({
    lines: lines.map((line) => ({ ...line, selected: selected && isAvailable(line) })),
  })),
  remove: (id) => set(({ lines }) => ({ lines: lines.filter((line) => line.id !== id) })),
  removeLines: (ids) => set(({ lines }) => ({ lines: lines.filter((line) => !ids.includes(line.id)) })),
  removeSelected: () => set(({ lines }) => ({ lines: lines.filter((line) => !line.selected) })),
  setAppliedVouchers: (appliedVouchers) => set({ appliedVouchers }),
  reset: () => set({ lines: [], ...initialDeliveryState, appliedVouchers: initialVouchers }),
}));

export function selectCartQuantity({ lines }: Pick<CartState, "lines">) {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

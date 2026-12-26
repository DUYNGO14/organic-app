import { createAddressState, initialDeliveryState } from "@/features/cart/store/cart-address";
import type { CartState } from "@/features/cart/store/cart.types";
import { addLine, changeLineSku, isAvailable } from "@/features/cart/utils/cart-lines";
import { resolveProductPack } from "@/utils/products/purchasable-product";
import { create } from "zustand";
export { formatDeliveryAddress, selectDeliveryAddress } from "@/features/cart/store/cart-address";
export { CART_VOUCHERS, getCartTotals, WELCOME_VOUCHER } from "@/features/cart/store/cart-totals";
export type * from "@/features/cart/store/cart.types";
export { isAvailable } from "@/features/cart/utils/cart-lines";

const initialVouchers = { product: null, shipping: null };

export const useCartStore = create<CartState>((set, get, api) => ({
  ...createAddressState(set, get, api),
  lines: [],
  appliedVouchers: initialVouchers,
  addProduct: (product, pack, quantity = 1) => {
    const resolved = resolveProductPack(product, pack);
    const sku = resolved.sku;
    if(!sku) return false;
    const lines = addLine(get().lines, resolved.product, sku, quantity);
    if(!lines) return false;
    set({ lines });
    return true;
  },
  changeSku: (id, skuId) => {
    const lines = changeLineSku(get().lines, id, skuId);
    if(!lines) return false;
    set({ lines });
    return true;
  },
  setQuantity: (id, quantity) => {
    if(!Number.isSafeInteger(quantity) || quantity < 1) return;
    set(({ lines }) => ({
      lines: lines.map((line) => {
        const next = { ...line, quantity };
        return line.id === id && isAvailable(next) ? next : line;
      })
    }));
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

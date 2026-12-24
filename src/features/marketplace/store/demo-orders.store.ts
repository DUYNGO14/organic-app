import { useCartStore, type AppliedVouchers, type CartLine, type DeliveryAddress, type PaymentMethod } from "@/features/cart";
import { create } from "zustand";
import { quoteCart } from "../utils/quote";
import { quoteBuyerCart } from "../utils/quote-buyer-cart";
import { getVoucherBuyer, useVoucherStore } from "@/features/vouchers";
import { recordPromotionEvent } from "@/utils/promotion-events";

type QuoteGroup = ReturnType<typeof quoteCart>["groups"][number];
export type DemoOrder = QuoteGroup & {
  id: string; checkoutId: string; createdAt: string; address: DeliveryAddress; status: "pending"; paymentMethod?: PaymentMethod;
};
type Draft = { id: string; lines: CartLine[]; fromCart: boolean; orderIds: string[] };
type DemoState = {
  orders: DemoOrder[]; draft: Draft | null;
  startCheckout: (lines: CartLine[], fromCart: boolean) => void;
  placeOrder: (address: DeliveryAddress | null, vouchers: Record<string, boolean>, platform: boolean, buyerVouchers?: AppliedVouchers, paymentMethod?: PaymentMethod) => DemoOrder[] | null;
  reset: () => void;
};
let sequence = 0;

export const useDemoOrderStore = create<DemoState>((set, get) => ({
  orders: [], draft: null,
  startCheckout: (lines, fromCart) => set({ draft: {
    id: `THU-${Date.now()}-${++sequence}`, lines: lines.map((line) => ({ ...line, pack: { ...line.pack } })), fromCart, orderIds: [],
  } }),
  placeOrder: (address, vouchers, platform, buyerVouchers, paymentMethod = "cash") => {
    const { draft, orders } = get();
    if (!draft) return null;
    if (draft.orderIds.length) return orders.filter((order) => draft.orderIds.includes(order.id));
    if (!address?.name.trim() || !address.phone.trim() || !address.address.trim()) return null;
    const currentLines = useCartStore.getState().lines;
    if (draft.fromCart && draft.lines.some((line) => !currentLines.some((current) => current.id === line.id
      && current.quantity === line.quantity && current.pack.price === line.pack.price))) return null;
    const quote = buyerVouchers ? quoteBuyerCart(draft.lines, buyerVouchers, getVoucherBuyer()) : quoteCart(draft.lines, vouchers, platform);
    if (!quote.valid) return null;
    const createdAt = new Date().toISOString();
    const placed = quote.groups.map((group, index): DemoOrder => ({
      ...group, id: `${draft.id}-${index + 1}`, checkoutId: draft.id, createdAt, address: { ...address }, status: "pending", paymentMethod,
    }));
    set({ orders: [...placed, ...orders], draft: { ...draft, orderIds: placed.map((order) => order.id) } });
    if (buyerVouchers) {
      const ids = "usedVoucherIds" in quote ? quote.usedVoucherIds as string[] : [];
      const wallet = useVoucherStore.getState();
      wallet.redeem(ids, placed.map((order) => order.shop.id));
      ids.forEach((id) => recordPromotionEvent({ kind: "redeem", buyerId: wallet.buyerId, subjectId: id, at: Date.now() }));
      useCartStore.getState().setAppliedVouchers({ product: null, shipping: null, shops: {} });
    }
    if (draft.fromCart) useCartStore.getState().removeLines(draft.lines.map((line) => line.id));
    return placed;
  },
  reset: () => set({ orders: [], draft: null }),
}));

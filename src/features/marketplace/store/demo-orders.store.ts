import { useCartStore, type AppliedVouchers, type CartLine, type DeliveryAddress, type PaymentMethod } from "@/features/cart/public";
import { quoteCart } from "@/features/marketplace/utils/quote";
import { quoteBuyerCart } from "@/features/marketplace/utils/quote-buyer-cart";
import { getVoucherBuyer, useVoucherStore } from "@/features/vouchers/public";
import { recordPromotionEvent } from "@/utils/promotions/promotion-events";
import { create } from "zustand";

type QuoteGroup = ReturnType<typeof quoteCart>["groups"][number];
export type DemoOrder = QuoteGroup & {
  id: string; checkoutId: string; createdAt: string; address: DeliveryAddress; status: "pending" | "confirmed" | "cancelled";
  cancelReason?: string; cancelDetails?: string; paymentMethod?: PaymentMethod;
};
type Draft = { id: string; lines: CartLine[]; fromCart: boolean; orderIds: string[] };
type DemoState = {
  orders: DemoOrder[]; draft: Draft | null;
  startCheckout: (lines: CartLine[], fromCart: boolean) => void;
  setDraftQuantity: (id: string, quantity: number) => void;
  cancelOrder: (id: string, reason: string, details?: string) => boolean;
  placeOrder: (address: DeliveryAddress | null, vouchers: Record<string, boolean>, platform: boolean, buyerVouchers?: AppliedVouchers, paymentMethod?: PaymentMethod) => DemoOrder[] | null;
  reset: () => void;
};
let sequence = 0;

export const useDemoOrderStore = create<DemoState>((set, get) => ({
  orders: [], draft: null,
  startCheckout: (lines, fromCart) => set({
    draft: {
      id: `THU-${Date.now().toString().slice(-6)}-${++sequence}`, lines: lines.map((line) => ({ ...line, pack: { ...line.pack } })), fromCart, orderIds: [],
    }
  }),
  setDraftQuantity: (id, quantity) => set((state) => state.draft ? ({
    draft: { ...state.draft, lines: state.draft.lines.map((line) => line.id === id ? { ...line, quantity } : line) },
  }) : {}),
  cancelOrder: (id, reason, details = "") => {
    const order = get().orders.find((item) => item.id === id);
    if(!order || order.status !== "pending") return false;
    set((state) => ({
      orders: state.orders.map((item) => item.id === id
        ? { ...item, status: "cancelled", cancelReason: reason, cancelDetails: details.trim() || undefined }
        : item)
    }));
    return true;
  },
  placeOrder: (address, vouchers, platform, buyerVouchers, paymentMethod = "cash") => {
    const { draft, orders } = get();
    if(!draft) return null;
    if(draft.orderIds.length) return orders.filter((order) => draft.orderIds.includes(order.id));
    if(!address?.name.trim() || !address.phone.trim() || !address.address.trim()) return null;
    const currentLines = useCartStore.getState().lines;
    if(draft.fromCart && draft.lines.some((line) => !currentLines.some((current) => current.id === line.id
      && current.quantity === line.quantity && current.pack.price === line.pack.price))) return null;
    const quote = buyerVouchers ? quoteBuyerCart(draft.lines, buyerVouchers, getVoucherBuyer()) : quoteCart(draft.lines, vouchers, platform);
    if(!quote.valid) return null;
    const createdAt = new Date().toISOString();
    const placed = quote.groups.map((group, index): DemoOrder => ({
      ...group, id: `${draft.id}-${index + 1}`, checkoutId: draft.id, createdAt, address: { ...address }, status: "pending", paymentMethod,
    }));
    set({ orders: [...placed, ...orders], draft: { ...draft, orderIds: placed.map((order) => order.id) } });
    if(buyerVouchers) {
      const ids = "usedVoucherIds" in quote ? quote.usedVoucherIds as string[] : [];
      const wallet = useVoucherStore.getState();
      wallet.redeem(ids, placed.map((order) => order.shop.id));
      ids.forEach((id) => recordPromotionEvent({ kind: "redeem", buyerId: wallet.buyerId, subjectId: id, at: Date.now() }));
      useCartStore.getState().setAppliedVouchers({ product: null, shipping: null, shops: {} });
    }
    if(draft.fromCart) useCartStore.getState().removeLines(draft.lines.map((line) => line.id));
    return placed;
  },
  reset: () => set({ orders: [], draft: null }),
}));

import { useAuthStore } from "@/features/auth/public";
import { transitionSellerOrder } from '@/features/seller/shared/utils/seller-order-model';
import { createSellerDemoOrders } from "@/fixtures/seller/seller-demo-orders";
import { type SellerOrder,type SellerOrderAction } from "@/types/seller-order";
import { create } from 'zustand';

type DemoState = {
  ownerId: string | null; orders: SellerOrder[];
  update: (id: string, action: SellerOrderAction, reason?: string) => boolean;
};
const owner = () => useAuthStore.getState().session?.userId ?? null;
export const useSellerDemoOrders = create<DemoState>((set, get) => ({
  ownerId: owner(), orders: owner() ? createSellerDemoOrders() : [],
  update: (id, action, reason) => {
    const state = get(), order = state.orders.find(item => item.id === id);
    if (!owner() || state.ownerId !== owner() || !order) return false;
    const next = transitionSellerOrder(order, action, reason);
    if (next === order) return false;
    set({ orders: state.orders.map(item => item.id === id ? next : item) });
    return true;
  },
}));
useAuthStore.subscribe((state, previous) => {
  const id = state.session?.userId ?? null;
  if (id !== (previous.session?.userId ?? null)) useSellerDemoOrders.setState({ ownerId: id, orders: id ? createSellerDemoOrders() : [] });
});

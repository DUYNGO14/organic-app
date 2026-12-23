import { create } from 'zustand';
import { useAuthStore } from '@/features/auth';
import { createSellerDemoOrders } from '../data/seller-demo-orders';
import { transitionSellerOrder } from '../utils/seller-order-model';
import type { SellerOrder, SellerOrderAction } from '../seller-order.types';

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

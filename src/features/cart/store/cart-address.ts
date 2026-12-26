import type { StateCreator } from "zustand";
import type { AddressState, CartState, DeliveryAddress } from "@/features/cart/store/cart.types";

export const initialDeliveryState = {
  addresses: [], selectedAddressId: null, defaultAddressId: null, paymentMethod: "cash",
} satisfies Pick<AddressState, "addresses" | "selectedAddressId" | "defaultAddressId" | "paymentMethod">;
let nextAddressId = 1;

export const createAddressState: StateCreator<CartState, [], [], AddressState> = (set) => ({
  ...initialDeliveryState,
  saveAddress: (address, makeDefault, id = String(nextAddressId++)) => {
    set((state) => ({
      addresses: state.addresses.some((entry) => entry.id === id)
        ? state.addresses.map((entry) => entry.id === id ? { ...address, id } : entry)
        : [...state.addresses, { ...address, id }],
      defaultAddressId: makeDefault || !state.defaultAddressId ? id : state.defaultAddressId,
    }));
    return id;
  },
  selectAddress: (id) => set((state) => state.addresses.some((entry) => entry.id === id) ? { selectedAddressId: id } : {}),
  setDefaultAddress: (id) => set((state) => state.addresses.some((entry) => entry.id === id) ? { defaultAddressId: id } : {}),
  removeAddress: (id) => set((state) => ({
    addresses: state.addresses.filter((entry) => entry.id !== id),
    selectedAddressId: state.selectedAddressId === id ? null : state.selectedAddressId,
    defaultAddressId: state.defaultAddressId === id
      ? state.addresses.find((entry) => entry.id !== id)?.id ?? null : state.defaultAddressId,
  })),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
});

export function selectDeliveryAddress(state: CartState) {
  const id = state.selectedAddressId ?? state.defaultAddressId;
  return state.addresses.find((address) => address.id === id) ?? null;
}

export function formatDeliveryAddress({ address, ward, district, province }: DeliveryAddress) {
  return [address, ward, district, province].filter(Boolean).join(", ");
}

import { useEffect, useState } from "react";
import { useVoucherBuyer } from "@/features/vouchers";
import { getCartTotals, isAvailable, selectDeliveryAddress, useCartStore } from "../store/cart.store";

export function useCartScreen(addressAction?: string) {
  const buyer = useVoucherBuyer();
  const lines = useCartStore((state) => state.lines);
  const vouchers = useCartStore((state) => state.appliedVouchers);
  const address = useCartStore(selectDeliveryAddress);
  const [addressOpen, setAddressOpen] = useState(addressAction === "edit");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  useEffect(() => useCartStore.subscribe((current, previous) => {
    if (previous.lines.length > 0 && !current.lines.length) setEditing(false);
  }), []);
  const selectedLines = lines.filter((line) => line.selected && isAvailable(line));
  const selectable = lines.filter(isAvailable);
  const selectedCount = selectedLines.length;
  const allSelected = selectedCount > 0 && selectedCount === selectable.length;
  const totals = getCartTotals(selectedLines, vouchers, "delivery", buyer);
  return { lines, address, addressOpen, setAddressOpen, checkoutOpen, setCheckoutOpen, editing, setEditing,
    selectedLines, selectedCount, allSelected, totals,
    setAllSelected: useCartStore((state) => state.setAllSelected), removeSelected: useCartStore((state) => state.removeSelected) };
}

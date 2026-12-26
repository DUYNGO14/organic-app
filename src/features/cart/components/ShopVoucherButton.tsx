import { useState } from "react";
import { Pressable, Text } from "react-native";
import { useCartStore, type CartLine } from "@/features/cart/store/cart.store";
import { VoucherPickerSheet } from "@/features/cart/components/VoucherPickerSheet";

export function ShopVoucherButton({ shopId, lines }: { shopId: string; lines: CartLine[] }) {
  const [open, setOpen] = useState(false);
  const code = useCartStore((state) => state.appliedVouchers.shops?.[shopId]);
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={`Voucher shop ${shopId}`}
      className="min-h-10 justify-center" onPress={() => setOpen(true)}>
      <Text className="font-vietnam text-body-sm text-primary">{code ? `Voucher shop: ${code} ›` : "Chọn voucher của shop ›"}</Text>
    </Pressable>
    {open && <VoucherPickerSheet shopId={shopId} lines={lines} includeShipping={false} onClose={() => setOpen(false)} />}
  </>;
}

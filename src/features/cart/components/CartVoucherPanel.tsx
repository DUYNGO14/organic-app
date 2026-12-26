import { useState } from "react";
import { ChevronRight, Ticket } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import { useCartStore, type CartLine } from "@/features/cart/store/cart.store";
import { VoucherPickerSheet } from "@/features/cart/components/VoucherPickerSheet";

export function CartVoucherPanel({ lines }: { lines: CartLine[] }) {
  const colors = useAppColors();
  const codes = useCartStore((state) => [state.appliedVouchers.product, state.appliedVouchers.shipping].filter(Boolean).join(" · "));
  const [open, setOpen] = useState(false);
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel="Chọn voucher sàn và vận chuyển" onPress={() => setOpen(true)}
      className="min-h-16 flex-row items-center gap-2 rounded-md border border-card-border bg-surface px-3 py-3">
      <Ticket size={19} color={colors.primary} />
      <View className="min-w-0 flex-1 gap-1"><Text className="font-vietnam text-label-sm text-ink">Khuyến mãi & Voucher</Text>
        <Text numberOfLines={2} className="font-vietnam text-card-meta text-muted">{codes || "Chọn mã giảm giá ADIGO và ưu đãi vận chuyển"}</Text></View>
      <ChevronRight size={16} color={colors.muted} />
    </Pressable>
    {open ? <VoucherPickerSheet lines={lines} includeShipping onClose={() => setOpen(false)} /> : null}
  </>;
}

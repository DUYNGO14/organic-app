import { useState } from "react";
import { Text } from "react-native";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { AppSheet, SheetFooter } from "@/components/common/BottomSheet";
import { PrimaryBtn } from "@/components/common";
import { buyerVoucherRules } from "@/constants/buyer-vouchers";
import { useVoucherBuyer } from "@/features/vouchers";
import { useCartStore, type CartLine } from "../store/cart.store";
import { CheckoutVoucherRow } from "./CheckoutVoucherRow";

export function VoucherPickerSheet({ lines, shopId, includeShipping, onClose }: {
  lines?: CartLine[]; shopId?: string; includeShipping: boolean; onClose: () => void;
}) {
  const cartLines = useCartStore((state) => state.lines);
  const [draft, setDraft] = useState(() => useCartStore.getState().appliedVouchers);
  const buyer = useVoucherBuyer();
  const items = lines ?? cartLines.filter((line) => line.selected);
  const rules = buyerVoucherRules.filter((rule) => shopId ? rule.issuer === "shop" && rule.shopId === shopId
    : rule.issuer === "platform" || (includeShipping && rule.issuer === "shipping"));
  return <AppSheet header={{ title: shopId ? "Voucher của shop" : "Chọn mã giảm giá",
    subtitle: shopId ? "Tối đa một mã cho shop này" : "Một mã sàn và một mã vận chuyển" }}
    snapPoints={["82%"]} fullWindowOnIOS enableContentPanningGesture={false} onDismiss={onClose}>
    <BottomSheetScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text className="font-vietnam text-body-sm text-muted">Chỉ mã đã nhận vào ví và đủ điều kiện mới được áp dụng. Chạm lại mã đã chọn để bỏ.</Text>
      {rules.map((rule) => {
        const slot = rule.issuer === "shipping" ? "shipping" : "product";
        const selected = shopId ? draft.shops?.[shopId] === rule.code : draft[slot] === rule.code;
        return <CheckoutVoucherRow key={rule.id} rule={rule} lines={items} buyer={buyer} selected={selected}
          onSelect={() => setDraft((current) => shopId
            ? { ...current, shops: { ...current.shops, [shopId]: selected ? null : rule.code } }
            : { ...current, [slot]: selected ? null : rule.code })} />;
      })}
    </BottomSheetScrollView>
    <SheetFooter guardGesture>
      <PrimaryBtn title="Đồng ý" fullWidth onPress={() => {
        useCartStore.getState().setAppliedVouchers(draft);
        onClose();
      }} />
    </SheetFooter>
  </AppSheet>;
}

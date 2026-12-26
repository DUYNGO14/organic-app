import { PrimaryBtn } from "@/components/common";
import { AppSheet, SheetFooter } from "@/components/common/BottomSheet";
import { SheetTextInput } from "@/components/forms/Input/SheetTextInput";
import { CheckoutVoucherRow } from "@/features/cart/components/CheckoutVoucherRow";
import { getCartTotals, useCartStore, type CartLine } from "@/features/cart/store/cart.store";
import { useVoucherBuyer } from "@/features/vouchers/public";
import { buyerVoucherRules } from "@/fixtures/promotions/buyer-vouchers.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { voucherUseReason } from "@/utils/promotions/voucher-eligibility";
import { findVoucherRule } from "@/utils/promotions/voucher-rules";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { Check, Ticket, TicketPercent } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Toast from "react-native-toast-message";

export function VoucherPickerSheet({ lines, shopId, includeShipping, onClose }: {
  lines?: CartLine[]; shopId?: string; includeShipping: boolean; onClose: () => void;
}) {
  const colors = useAppColors();
  const cartLines = useCartStore((state) => state.lines);
  const [draft, setDraft] = useState(() => useCartStore.getState().appliedVouchers);
  const [promoCode, setPromoCode] = useState("");
  const buyer = useVoucherBuyer();
  const items = lines ?? cartLines.filter((line) => line.selected);
  const rules = buyerVoucherRules.filter((rule) => shopId ? rule.issuer === "shop" && rule.shopId === shopId
    : rule.issuer === "platform" || (includeShipping && rule.issuer === "shipping"));
  const totals = getCartTotals(items, draft, "delivery", buyer);
  const selectedCodes = [draft.product, includeShipping ? draft.shipping : null, ...Object.values(draft.shops ?? {})].filter(Boolean);
  const saving = totals.platformDiscount + totals.shopDiscount + totals.shippingDiscount;

  function applyPromoCode() {
    const code = promoCode.trim().toUpperCase();
    const rule = findVoucherRule(code);
    if(!rule || !rules.some((item) => item.id === rule.id)) {
      Toast.show({ type: "info", text1: "Không tìm thấy mã", text2: "Mã không áp dụng cho các sản phẩm trong đơn." });
      return;
    }
    if(!buyer.collectedIds.includes(rule.id)) {
      Toast.show({ type: "info", text1: "Mã chưa có trong ví", text2: "Hãy nhận voucher vào ví trước khi áp dụng." });
      return;
    }
    const reason = voucherUseReason(rule, items, buyer);
    if(reason) {
      Toast.show({ type: "info", text1: "Chưa đủ điều kiện", text2: reason });
      return;
    }
    setDraft((current) => rule.issuer === "shop"
      ? { ...current, shops: { ...current.shops, [rule.shopId!]: current.shops?.[rule.shopId!] === rule.code ? null : rule.code } }
      : rule.issuer === "shipping"
        ? { ...current, shipping: current.shipping === rule.code ? null : rule.code }
        : { ...current, product: current.product === rule.code ? null : rule.code });
    setPromoCode("");
  }

  return <AppSheet header={{ title: shopId ? "Voucher của shop" : "Chọn voucher", subtitle: shopId ? "Tối đa một mã cho shop này" : "Áp dụng mã đủ điều kiện cho đơn hàng" }}
    snapPoints={["82%"]} fullWindowOnIOS enableContentPanningGesture={false} onDismiss={onClose}>
    <View className="flex-1">
      <View className="flex-row items-center gap-2 px-4 pb-2 pt-3">
        <View className="h-11 flex-1 flex-row items-center rounded-lg border border-border bg-surface px-3">
          <SheetTextInput accessibilityLabel="Nhập mã giảm giá" value={promoCode} onChangeText={setPromoCode}
            autoCapitalize="characters" autoCorrect={false} placeholder="Nhập mã giảm giá..."
            placeholderTextColor={colors.muted} className="h-full flex-1 font-vietnam text-body-sm text-ink" />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Áp dụng mã voucher" onPress={applyPromoCode}
          className="min-h-11 justify-center rounded-lg bg-primary-container px-3 active:opacity-70">
          <Text className="font-vietnam text-label-md text-primary">Áp dụng</Text>
        </Pressable>
      </View>
      <View className="flex-1 px-4">
        <Text className="mb-2 mt-2 font-vietnam text-label-md text-ink">{includeShipping ? "Mã vận chuyển & ưu đãi" : "Voucher áp dụng"}</Text>
        <BottomSheetScrollView className="flex-1" contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
          {rules.map((rule) => {
            const slot = rule.issuer === "shipping" ? "shipping" : "product";
            const selected = shopId ? draft.shops?.[shopId] === rule.code : draft[slot] === rule.code;
            return <CheckoutVoucherRow key={rule.id} rule={rule} lines={items} buyer={buyer} selected={selected}
              onSelect={() => setDraft((current) => shopId
                ? { ...current, shops: { ...current.shops, [shopId]: selected ? null : rule.code } }
                : { ...current, [slot]: selected ? null : rule.code })} />;
          })}
        </BottomSheetScrollView>
      </View>
      <SheetFooter guardGesture className="flex-row items-center justify-between">
        <View className="min-w-0 flex-1">
          <Text className="font-vietnam text-body-sm text-muted">Đã chọn {selectedCodes.length} mã</Text>
          <View className="flex-row items-center gap-1">
            {saving > 0 ? <TicketPercent size={15} color={colors.primary} /> : <Ticket size={15} color={colors.primary} />}
            <Text className="font-vietnam text-label-md text-primary">Tiết kiệm {saving.toLocaleString("vi-VN")} đ</Text>
          </View>
        </View>
        <PrimaryBtn title="Đồng ý" onPress={() => {
          useCartStore.getState().setAppliedVouchers(draft);
          onClose();
        }} trailingIcon={<Check size={16} color={colors.onPrimary} />} />
      </SheetFooter>
    </View>
  </AppSheet>;
}

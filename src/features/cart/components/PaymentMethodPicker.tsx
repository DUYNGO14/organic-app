import { AppSheet, SheetFooter } from "@/components/common/BottomSheet";
import { PrimaryBtn } from "@/components/common";
import { useCartStore, type PaymentMethod } from "@/features/cart/store/cart.store";
import { useAppColors } from "@/hooks/use-app-colors";
import { cn } from "@/lib/cn";
import { Banknote, Check, ChevronRight, CreditCard, Landmark, QrCode, Wallet } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

const methods = [
  { id: "cash", title: "cart.cashOnDelivery", note: "Thanh toán trực tiếp khi nhận hàng", Icon: Banknote },
  { id: "momo", title: "Ví điện tử MoMo", note: "MoMo · thanh toán mô phỏng", Icon: Wallet, brand: "#A50064", badge: "mo" },
  { id: "zalopay", title: "Ví điện tử ZaloPay", note: "ZaloPay · thanh toán mô phỏng", Icon: Wallet, brand: "#0068FF", badge: "ZP" },
  { id: "vnpay", title: "VNPay / Chuyển khoản QR", note: "Thanh toán QR mô phỏng", Icon: QrCode },
  { id: "card", title: "Thẻ tín dụng / Ghi nợ", note: "Visa / Mastercard · mô phỏng", Icon: CreditCard },
  { id: "bank-transfer", title: "cart.bankTransfer", note: "Chuyển khoản theo thông tin đơn hàng", Icon: Landmark },
] satisfies { id: PaymentMethod; title: string; note: string; Icon: typeof Banknote; brand?: string; badge?: string }[];

export function PaymentMethodPicker({ isPickup }: { isPickup: boolean }) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const paymentMethod = useCartStore((state) => state.paymentMethod);
  const setPaymentMethod = useCartStore((state) => state.setPaymentMethod);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(paymentMethod);
  const current = methods.find(({ id }) => id === paymentMethod) ?? methods[0];
  const CurrentIcon = current.Icon;

  function showSheet() {
    setDraft(paymentMethod);
    setOpen(true);
  }

  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={t("cart.paymentMethod")} onPress={showSheet}
      className="min-h-16 flex-row items-center gap-3 rounded-lg border border-card-border bg-surface px-4 py-3 active:bg-surface-soft">
      <View className="h-9 w-9 items-center justify-center rounded-md bg-primary-container"><CurrentIcon size={18} color={colors.primary} /></View>
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className="font-vietnam text-body-sm text-ink">{t("cart.paymentMethod")}</Text>
        <Text numberOfLines={1} className="font-vietnam text-label-sm text-muted">{t(isPickup && paymentMethod === "cash" ? "cart.cashAtPickup" : current.title)}</Text>
      </View>
      <Text className="font-vietnam text-label-sm text-primary">Đang chọn</Text>
      <ChevronRight size={18} color={colors.muted} />
    </Pressable>
    {open ? <AppSheet header={{ title: "Chọn phương thức thanh toán", subtitle: "Chọn cách thanh toán cho đơn hàng này" }}
      snapPoints={["58%"]} fullWindowOnIOS enableContentPanningGesture={false} onDismiss={() => setOpen(false)}>
      <View className="flex-1 gap-3 px-4 py-4" accessibilityRole="radiogroup">
        {methods.map(({ id, title, note, Icon, brand, badge }) => {
          const selected = draft === id;
          return <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked: selected }}
            onPress={() => setDraft(id)} className={cn("min-h-16 flex-row items-center gap-3 rounded-lg border px-3 py-3 active:opacity-80",
              selected ? "border-primary bg-primary-container/50" : "border-card-border bg-surface")}>
            <View className={cn("h-10 w-10 items-center justify-center rounded-md", brand ? "" : selected ? "bg-primary-container" : "bg-surface-container-low")}
              style={brand ? { backgroundColor: brand } : undefined}>
              {badge ? <Text className="font-vietnam text-label-sm font-bold text-white">{badge}</Text> : <Icon size={20} color={selected ? colors.primary : colors.muted} />}
            </View>
            <View className="min-w-0 flex-1 gap-1">
              <Text className="font-vietnam text-body-emphasis text-ink">{t(isPickup && id === "cash" ? "cart.cashAtPickup" : title)}</Text>
              <Text className="font-vietnam text-body-sm text-muted">{note}</Text>
            </View>
            <View className={cn("h-5 w-5 items-center justify-center rounded-full border", selected ? "border-primary bg-primary" : "border-border-strong bg-surface")}>
              {selected ? <Check size={12} color={colors.onPrimary} strokeWidth={3} /> : null}
            </View>
          </Pressable>;
        })}
      </View>
      <SheetFooter guardGesture>
        <PrimaryBtn title="Xác nhận" fullWidth onPress={() => { setPaymentMethod(draft); setOpen(false); }} />
      </SheetFooter>
    </AppSheet> : null}
  </>;
}

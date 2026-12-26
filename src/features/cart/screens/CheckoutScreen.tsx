import { Checkbox, PrimaryBtn } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useDemoCheckout, useDemoOrderStore } from "@/features/marketplace/public";
import { useVoucherBuyer } from "@/features/vouchers/public";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { AddressBookBottomSheet } from "@/features/cart/components/AddressBookBottomSheet";
import { CartSummary } from "@/features/cart/components/CartSummary";
import { CartAddressStrip } from "@/features/cart/components/CartAddressStrip";
import { CheckoutShopTotals } from "@/features/cart/components/CheckoutShopTotals";
import { PaymentMethodPicker } from "@/features/cart/components/PaymentMethodPicker";
import { ShopCartGroup, groupCartLines } from "@/features/cart/components/ShopCartGroup";
import { VoucherPickerSheet } from "@/features/cart/components/VoucherPickerSheet";
import { VoucherSection } from "@/features/cart/components/VoucherSection";
import { getCartTotals, selectDeliveryAddress, useCartStore } from "@/features/cart/store/cart.store";

export default function CheckoutScreen() {
  const { t } = useTranslation();
  const draft = useDemoOrderStore((state) => state.draft);
  const updateDraftQuantity = useDemoOrderStore((state) => state.setDraftQuantity);
  const address = useCartStore(selectDeliveryAddress);
  const appliedVouchers = useCartStore((state) => state.appliedVouchers);
  const buyer = useVoucherBuyer();
  const [addressBookOpen, setAddressBookOpen] = useState(false);
  const [voucherPickerOpen, setVoucherPickerOpen] = useState(false);
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false);
  const lines = draft?.lines ?? [];
  const totals = getCartTotals(lines, appliedVouchers, "delivery", buyer);
  const submitDemo = useDemoCheckout(lines, draft?.fromCart ?? false, () => {});

  function changeQuantity(id: string, quantity: number) {
    const line = lines.find((item) => item.id === id);
    if (!line) return;
    const next = Math.max(1, Math.min(quantity, line.pack.stock ?? 99));
    if (draft?.fromCart) useCartStore.getState().setQuantity(id, next);
    updateDraftQuantity(id, next);
  }

  function placeOrder() {
    if (!address) {
      setAddressBookOpen(true);
      return;
    }
    if (!hasAcceptedTerms) {
      Toast.show({ type: "info", text1: t("cart.pleaseAcceptTheTerms"), text2: t("cart.readAndAcceptTheSalesTerms") });
      return;
    }
    submitDemo();
  }

  if (!draft || !lines.length) return <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
    <StackHeader title={t("cart.reviewCheckout")} />
    <View className="flex-1 items-center justify-center gap-3 px-6">
      <Text className="text-center font-vietnam text-body-md text-muted">Không có sản phẩm để thanh toán. Hãy quay lại giỏ hàng và chọn sản phẩm.</Text>
      <PrimaryBtn title="Về giỏ hàng" onPress={() => router.replace("/(tabs)/cart")} />
    </View>
  </SafeAreaView>;

  return <SafeAreaView testID="checkout-screen" className="flex-1 bg-surface-soft" edges={["top", "bottom", "left", "right"]}>
    <StackHeader title={t("cart.reviewCheckout")} />
    <ScrollView className="flex-1" contentContainerStyle={{ padding: 12, paddingBottom: 20, gap: 12 }} keyboardShouldPersistTaps="handled">
      <Text className="font-vietnam text-body-sm text-muted">Đơn hàng mô phỏng · Không thu tiền hoặc gửi đơn đến người bán.</Text>
      <CartAddressStrip address={address} onEdit={() => setAddressBookOpen(true)} />
      {groupCartLines(lines).map((group) => <View key={group.shopId} className="rounded-lg border border-card-border bg-surface p-3">
        <ShopCartGroup group={group} checkout onQuantityChange={changeQuantity} />
      </View>)}
      <View className="gap-3">
        <VoucherSection vouchers={appliedVouchers} includeShipping onPress={() => setVoucherPickerOpen(true)} />
        <PaymentMethodPicker isPickup={false} />
      </View>
      <CheckoutShopTotals lines={lines} vouchers={appliedVouchers} />
      <CartSummary selectedCount={lines.length} totals={totals} isPickup={false} compact />
      <View className="rounded-lg border border-card-border bg-surface p-3">
        <Checkbox checked={hasAcceptedTerms} description={t("cart.iHaveReadAndAcceptThe")}
          label={t("cart.acceptTheOrderTerms")} onCheckedChange={setHasAcceptedTerms} />
        <View className="ml-8 mt-1 flex-row flex-wrap gap-x-3">
          <Pressable accessibilityRole="link" onPress={() => router.push("/legal/sale")}><Text className="font-vietnam text-body-sm text-primary">{t("cart.sales")}</Text></Pressable>
          <Pressable accessibilityRole="link" onPress={() => router.push("/legal/delivery")}><Text className="font-vietnam text-body-sm text-primary">{t("cart.delivery")}</Text></Pressable>
          <Pressable accessibilityRole="link" onPress={() => router.push("/legal/returns")}><Text className="font-vietnam text-body-sm text-primary">{t("cart.returns")}</Text></Pressable>
        </View>
      </View>
    </ScrollView>
    <View className="border-t border-card-border bg-surface p-3">
      <PrimaryBtn title="Đặt đơn thử" fullWidth disabled={!hasAcceptedTerms || totals.errors.length > 0} onPress={placeOrder} />
    </View>
    {addressBookOpen ? <AddressBookBottomSheet onClose={() => setAddressBookOpen(false)} /> : null}
    {voucherPickerOpen ? <VoucherPickerSheet lines={lines} includeShipping onClose={() => setVoucherPickerOpen(false)} /> : null}
  </SafeAreaView>;
}

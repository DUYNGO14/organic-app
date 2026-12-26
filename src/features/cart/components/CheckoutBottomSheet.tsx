import { useTranslation } from "react-i18next";
import { Checkbox, PrimaryBtn } from "@/components/common";
import { useDemoCheckout } from "@/features/marketplace/public";
import { useVoucherBuyer } from "@/features/vouchers/public";
import { getCartTotals, selectDeliveryAddress, useCartStore, type CartLine } from "@/features/cart/store/cart.store";
import { useBottomSheetScrollableCreator } from "@gorhom/bottom-sheet";
import { FlashList } from "@shopify/flash-list";
import { useState } from "react";
import { FlatList, Platform, Pressable, Text, View, type ScrollViewProps } from "react-native";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import { AddressBookBottomSheet } from "@/features/cart/components/AddressBookBottomSheet";
import { AppSheet, SheetFooter } from "@/components/common/BottomSheet";
import { groupCartLines, ShopCartGroup } from "@/features/cart/components/ShopCartGroup";
import { CheckoutShopTotals } from "@/features/cart/components/CheckoutShopTotals";
import { CartSummary } from "@/features/cart/components/CartSummary";
import { DeliveryAddressCard } from "@/features/cart/components/DeliveryAddressCard";
import { PaymentMethodPicker } from "@/features/cart/components/PaymentMethodPicker";
import { VoucherPickerSheet } from "@/features/cart/components/VoucherPickerSheet";
import { VoucherSection } from "@/features/cart/components/VoucherSection";

export type CheckoutBottomSheetProps = {
  lines: CartLine[];
  onClose: () => void;
  onQuantityChange?: (id: string, quantity: number) => void;
  fromCart?: boolean;
};

const CheckoutList = Platform.OS === "web" ? FlatList : FlashList;

export function CheckoutBottomSheet({
  lines,
  onClose,
  onQuantityChange,
  fromCart = false,
}: CheckoutBottomSheetProps) {
  const { t } = useTranslation();
  const [viewportHeight, setViewportHeight] = useState(0);
  const [addressBookOpen, setAddressBookOpen] = useState(false);
  const [voucherPickerOpen, setVoucherPickerOpen] = useState(false);
  const renderScrollComponent = useBottomSheetScrollableCreator<ScrollViewProps>();
  const address = useCartStore(selectDeliveryAddress);
  const appliedVouchers = useCartStore((state) => state.appliedVouchers);
  const buyer = useVoucherBuyer();
  const isPickup = false;
  const totals = getCartTotals(lines, appliedVouchers, "delivery", buyer);
  const submitDemo = useDemoCheckout(lines, fromCart, onClose);
  const [hasAcceptedCheckoutTerms, setHasAcceptedCheckoutTerms] = useState(false);

  async function handlePlaceOrder() {
    if (!isPickup && !address) {
      setAddressBookOpen(true);
      return;
    }

    if (!hasAcceptedCheckoutTerms) {
      Toast.show({ type: "info", text1: t("cart.pleaseAcceptTheTerms"), text2: t("cart.readAndAcceptTheSalesTerms") });
      return;
    }

    submitDemo();
  }

  if (addressBookOpen) {
    return <AddressBookBottomSheet onClose={() => setAddressBookOpen(false)} />;
  }

  return (
    <>
      <AppSheet
        mode="inline"
        header={{ title: t("cart.reviewCheckout") }}
        enableContentPanningGesture={false}
        onDismiss={onClose}
      >
        <View
          style={{ flex: 1, minHeight: 0 }}
          onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
        >
          {viewportHeight > 0 ? (
            <CheckoutList
              style={{ flexGrow: 0, flexShrink: 0, height: viewportHeight }}
              contentContainerStyle={{ padding: 16 }}
              data={groupCartLines(lines)}
              keyExtractor={(group) => group.shopId}
              renderItem={({ item }) => (
                <View className="pb-3">
                  <ShopCartGroup group={item} checkout onQuantityChange={onQuantityChange} />
                </View>
              )}
              renderScrollComponent={renderScrollComponent}
              ListHeaderComponent={
                <View className="gap-3 pb-4">
                  <Text className="font-vietnam text-body-sm text-muted">Đặt đơn thử · Không thu tiền hoặc giao hàng. Giá và phí giao hàng là dữ liệu mẫu.</Text>
                  {!isPickup ? (
                    <DeliveryAddressCard
                      address={address}
                      onEdit={() => setAddressBookOpen(true)}
                    />
                  ) : null}
                </View>
              }
              ListFooterComponent={
                <View className="gap-4 pt-1">
                  <VoucherSection vouchers={appliedVouchers} includeShipping={!isPickup} onPress={() => setVoucherPickerOpen(true)} />
                  <PaymentMethodPicker isPickup={isPickup} />
                  <CheckoutShopTotals lines={lines} vouchers={appliedVouchers} />
                  <CartSummary selectedCount={lines.length} totals={totals} isPickup={isPickup} />
                  <View className="rounded-lg border border-card-border bg-surface-container-low/60 p-3">
                    <Checkbox
                      checked={hasAcceptedCheckoutTerms}
                      description={t("cart.iHaveReadAndAcceptThe")}
                      label={t("cart.acceptTheOrderTerms")}
                      onCheckedChange={setHasAcceptedCheckoutTerms}
                    />
                    <View className="ml-8 mt-1 flex-row flex-wrap gap-x-3">
                      <Pressable accessibilityRole="link" onPress={() => router.push("/legal/sale")}><Text className="font-vietnam text-body-sm text-primary">{t("cart.sales")}</Text></Pressable>
                      <Pressable accessibilityRole="link" onPress={() => router.push("/legal/delivery")}><Text className="font-vietnam text-body-sm text-primary">{t("cart.delivery")}</Text></Pressable>
                      <Pressable accessibilityRole="link" onPress={() => router.push("/legal/returns")}><Text className="font-vietnam text-body-sm text-primary">{t("cart.returns")}</Text></Pressable>
                    </View>
                  </View>
                </View>
              }
            />
          ) : null}
        </View>
        <SheetFooter guardGesture>
          <PrimaryBtn
            title="Đặt đơn thử"
            fullWidth
            disabled={lines.length === 0 || !hasAcceptedCheckoutTerms || totals.errors.length > 0}
            onPress={() => void handlePlaceOrder()}
          />
        </SheetFooter>
      </AppSheet>
      {voucherPickerOpen ? (
        <VoucherPickerSheet lines={lines} includeShipping={!isPickup} onClose={() => setVoucherPickerOpen(false)} />
      ) : null}
    </>
  );
}

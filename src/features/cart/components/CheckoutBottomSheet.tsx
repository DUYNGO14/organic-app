import { useTranslation } from "react-i18next";
import { Checkbox, PrimaryBtn } from "@/components/common";
import { useAuthStore } from "@/features/auth";
import { acceptLegalDocuments, getLegalAccount } from "@/features/legal";
import { demoStores } from "@/features/stores";
import { getCartTotals, selectDeliveryAddress, useCartStore, type CartLine, type FulfillmentMethod } from "../store/cart.store";
import { useBottomSheetScrollableCreator } from "@gorhom/bottom-sheet";
import { FlashList } from "@shopify/flash-list";
import { useState } from "react";
import { Pressable, Text, View, type ScrollViewProps } from "react-native";
import { router } from "expo-router";
import { usePostHog } from "posthog-react-native";
import Toast from "react-native-toast-message";
import { AddressBookBottomSheet } from "./AddressBookBottomSheet";
import { AppSheet, SheetFooter } from "@/components/common/BottomSheet";
import { CartItemCard } from "./CartItemCard";
import { CartSummary } from "./CartSummary";
import { CheckoutFulfillment } from "./CheckoutFulfillment";
import { DeliveryAddressCard } from "./DeliveryAddressCard";
import { PaymentMethodPicker } from "./PaymentMethodPicker";
import { VoucherPickerSheet } from "./VoucherPickerSheet";
import { VoucherSection } from "./VoucherSection";

type CheckoutBottomSheetProps = {
  lines: CartLine[];
  onClose: () => void;
  onQuantityChange?: (id: string, quantity: number) => void;
};

export function CheckoutBottomSheet({
  lines,
  onClose,
  onQuantityChange,
}: CheckoutBottomSheetProps) {
  const { t } = useTranslation();
  const posthog = usePostHog();
  const [viewportHeight, setViewportHeight] = useState(0);
  const [addressBookOpen, setAddressBookOpen] = useState(false);
  const [voucherPickerOpen, setVoucherPickerOpen] = useState(false);
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>("delivery");
  const [pickupStoreId, setPickupStoreId] = useState<string | null>(null);
  const renderScrollComponent = useBottomSheetScrollableCreator<ScrollViewProps>();
  const address = useCartStore(selectDeliveryAddress);
  const appliedVouchers = useCartStore((state) => state.appliedVouchers);
  const account = useAuthStore((state) => getLegalAccount(state.session));
  const isPickup = fulfillment === "pickup";
  const hasPickupStore = demoStores.some((store) => store.id === pickupStoreId);
  const totals = getCartTotals(lines, appliedVouchers, fulfillment);
  const [hasAcceptedCheckoutTerms, setHasAcceptedCheckoutTerms] = useState(false);

  async function handlePlaceOrder() {
    if (isPickup && !hasPickupStore) return;

    if (!isPickup && !address) {
      setAddressBookOpen(true);
      return;
    }

    if (!hasAcceptedCheckoutTerms) {
      Toast.show({ type: "info", text1: t("cart.pleaseAcceptTheTerms"), text2: t("cart.readAndAcceptTheSalesTerms") });
      return;
    }

    if (account) await acceptLegalDocuments(account, ["sale", "delivery", "returns"], "checkout");

    posthog?.capture("order_placement_attempted", {
      fulfillment_method: fulfillment,
      item_count: lines.length,
      voucher_count: Object.values(appliedVouchers).filter(Boolean).length,
    });

    Toast.show({
      type: "error",
      text1: t("cart.couldNotPlaceTheOrder"),
      text2: t("cart.theAppIsNotConnectedTo"),
    });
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
            <FlashList
              style={{ flex: 0, height: viewportHeight }}
              contentContainerStyle={{ padding: 16 }}
              data={lines}
              keyExtractor={(line) => line.id}
              renderItem={({ item }) => (
                <View className="pb-3">
                  <CartItemCard
                    line={item}
                    variant="checkout"
                    onQuantityChange={
                      onQuantityChange
                        ? (quantity) => onQuantityChange(item.id, quantity)
                        : undefined
                    }
                  />
                </View>
              )}
              renderScrollComponent={renderScrollComponent}
              ListHeaderComponent={
                <View className="gap-3 pb-4">
                  <CheckoutFulfillment
                    method={fulfillment}
                    onMethodChange={setFulfillment}
                    pickupStoreId={pickupStoreId}
                    onPickupStoreChange={setPickupStoreId}
                  />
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
            title={t("cart.placeOrder")}
            fullWidth
            disabled={lines.length === 0 || !hasAcceptedCheckoutTerms || (isPickup && !hasPickupStore)}
            onPress={() => void handlePlaceOrder()}
          />
        </SheetFooter>
      </AppSheet>
      {voucherPickerOpen ? (
        <VoucherPickerSheet includeShipping={!isPickup} onClose={() => setVoucherPickerOpen(false)} />
      ) : null}
    </>
  );
}

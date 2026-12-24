import { ScreenSkeleton, type ScreenLoadingProps } from "@/components/common/Skeleton/ScreenSkeleton";
import { BuyerList } from "@/components/product/BuyerList";
import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AddressBookBottomSheet } from "../../components/AddressBookBottomSheet";
import { CartAddressStrip } from "../../components/CartAddressStrip";
import { CartPurchaseBar } from "../../components/CartPurchaseBar";
import { CartShopCard } from "../../components/CartShopCard";
import { CartToolbar } from "../../components/CartToolbar";
import { CartTotalsPanel } from "../../components/CartTotalsPanel";
import { CartVoucherPanel } from "../../components/CartVoucherPanel";
import { CheckoutBottomSheet } from "../../components/CheckoutEntry";
import { EmptyCart } from "../../components/EmptyCart";
import { groupCartLines, type ShopCartGroupData } from "../../components/ShopCartGroup";
import { useCartScreen } from "../../hooks/use-cart-screen";

function renderShop({ item }: { item: ShopCartGroupData }) {
  return <CartShopCard group={item} />;
}

export default function CartScreen({ isLoading = false }: ScreenLoadingProps = {}) {
  const { address } = useLocalSearchParams<{ address?: string }>();
  const state = useCartScreen(address);
  return <>
    <SafeAreaView testID="buyer-cart-screen" edges={["bottom", "left", "right"]} className="flex-1 bg-surface-soft"
      accessibilityElementsHidden={state.checkoutOpen || state.addressOpen}
      importantForAccessibility={state.checkoutOpen || state.addressOpen ? "no-hide-descendants" : "auto"}>
      <CartToolbar count={state.lines.length} editing={state.editing} onEdit={() => state.setEditing(!state.editing)} />
      {isLoading ? <ScreenSkeleton variant="cart" /> : !state.lines.length ? <EmptyCart /> : <>
        <BuyerList data={groupCartLines(state.lines)} keyExtractor={(group) => group.shopId} renderItem={renderShop}
          contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 16 }}
          ListHeaderComponent={<CartAddressStrip address={state.address} onEdit={() => state.setAddressOpen(true)} />}
          ListFooterComponent={<View className="gap-3">
            <CartVoucherPanel lines={state.selectedLines} />
            <CartTotalsPanel totals={state.totals} />
          </View>} />
        <CartPurchaseBar count={state.selectedCount} checked={state.allSelected} mixed={state.selectedCount > 0 && !state.allSelected}
          total={state.totals.total} editing={state.editing} disabled={!state.selectedCount || (!state.editing && state.totals.errors.length > 0)}
          onSelect={state.setAllSelected} onRemove={state.removeSelected} onCheckout={() => state.setCheckoutOpen(true)} />
      </>}
    </SafeAreaView>
    {state.addressOpen ? <AddressBookBottomSheet onClose={() => state.setAddressOpen(false)} />
      : state.checkoutOpen ? <CheckoutBottomSheet fromCart lines={state.selectedLines} onClose={() => state.setCheckoutOpen(false)} /> : null}
  </>;
}

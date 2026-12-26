import { ScreenSkeleton, type ScreenLoadingProps } from "@/components/feedback/Skeleton/ScreenSkeleton";
import { BuyerList } from "@/components/product/BuyerList";
import { router, useLocalSearchParams } from "expo-router";
import { useDemoOrderStore } from "@/features/marketplace/public";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AddressBookBottomSheet } from "@/features/cart/components/AddressBookBottomSheet";
import { CartAddressStrip } from "@/features/cart/components/CartAddressStrip";
import { CartPurchaseBar } from "@/features/cart/components/CartPurchaseBar";
import { CartShopCard } from "@/features/cart/components/CartShopCard";
import { CartToolbar } from "@/features/cart/components/CartToolbar";
import { CartTotalsPanel } from "@/features/cart/components/CartTotalsPanel";
import { CartVoucherPanel } from "@/features/cart/components/CartVoucherPanel";
import { EmptyCart } from "@/features/cart/components/EmptyCart";
import { groupCartLines, type ShopCartGroupData } from "@/features/cart/components/ShopCartGroup";
import { useCartScreen } from "@/features/cart/hooks/use-cart-screen";

function renderShop({ item }: { item: ShopCartGroupData }) {
  return <CartShopCard group={item} />;
}

export default function CartScreen({ isLoading = false }: ScreenLoadingProps = {}) {
  const { address } = useLocalSearchParams<{ address?: string }>();
  const state = useCartScreen(address);
  return <>
    <SafeAreaView testID="buyer-cart-screen" edges={["bottom", "left", "right"]} className="flex-1 bg-surface-soft"
      accessibilityElementsHidden={state.addressOpen}
      importantForAccessibility={state.addressOpen ? "no-hide-descendants" : "auto"}>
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
          onSelect={state.setAllSelected} onRemove={state.removeSelected} onCheckout={() => {
            useDemoOrderStore.getState().startCheckout(state.selectedLines, true);
            router.push("/checkout");
          }} />
      </>}
    </SafeAreaView>
    {state.addressOpen ? <AddressBookBottomSheet onClose={() => state.setAddressOpen(false)} /> : null}
  </>;
}

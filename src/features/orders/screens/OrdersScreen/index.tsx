import { ScreenSkeleton, type ScreenLoadingProps } from "@/components/common/Skeleton/ScreenSkeleton";
import { BuyerList } from "@/components/product/BuyerList";
import { Platform, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { purchaseFilters, type PurchaseFilter } from "../../utils/purchase-orders";
import { EmptyOrders } from "../../components/EmptyOrders";
import { OrderCard } from "../../components/OrderCard";
import { OrderDetailSheet } from "../../components/OrderDetailSheet";
import { OrderReviewSheet } from "../../components/OrderReviewSheet";
import { PurchaseOrderFilters } from "../../components/PurchaseOrderFilters";
import { PurchaseOrdersToolbar } from "../../components/PurchaseOrdersToolbar";
import { PurchaseOrderSearch } from "../../components/PurchaseOrderSearch";
import { useOrderActions } from "../../hooks/use-order-actions";
import { usePurchaseOrders } from "../../hooks/use-purchase-orders";

export default function OrdersScreen({ isLoading = false }: ScreenLoadingProps = {}) {
  const { filter, resetId } = useLocalSearchParams<{ filter?: string; resetId?: string }>();
  const initial = purchaseFilters.find((item) => item.id === filter)?.id ?? "all";
  return <OrdersContent key={JSON.stringify([initial, resetId])} isLoading={isLoading} initialFilter={initial} />;
}

function OrdersContent({ isLoading, initialFilter }: ScreenLoadingProps & { initialFilter: PurchaseFilter }) {
  const state = usePurchaseOrders(initialFilter);
  const actions = useOrderActions();
  if (isLoading) return <ScreenSkeleton variant="orders" />;
  return <View testID="purchase-orders-screen" className="flex-1 bg-surface-soft">
    <View accessibilityElementsHidden={Boolean(actions.detailOrder || actions.reviewOrder)}
      importantForAccessibility={actions.detailOrder || actions.reviewOrder ? "no-hide-descendants" : "auto"} className="flex-1">
      <PurchaseOrdersToolbar />
      <PurchaseOrderFilters state={state} />
      {state.orders.length > 0 ? <PurchaseOrderSearch value={state.query} onChange={state.setQuery} /> : null}
      {!state.visible.length ? <EmptyOrders hasOrders={state.orders.length > 0} query={state.query} onReset={() => { state.setFilter("all"); state.setQuery(""); }} />
        : <BuyerList data={state.visible} keyExtractor={(order) => order.id} resetKey={JSON.stringify([state.filter, state.query])}
        extraData={actions.reviews} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 12, paddingBottom: Platform.OS === "android" ? 112 : 80 }}
        renderItem={({ item }) => <OrderCard order={item} review={actions.reviews[item.id]} onAction={actions.action} onReorder={actions.reorder} onDetails={actions.setDetailOrder} />}
        />}
    </View>
    {actions.reviewOrder ? <OrderReviewSheet order={actions.reviewOrder} onClose={() => actions.setReviewOrder(null)} onSubmit={actions.submit} /> : null}
    {actions.detailOrder ? <OrderDetailSheet order={actions.detailOrder} onClose={() => actions.setDetailOrder(null)} /> : null}
  </View>;
}

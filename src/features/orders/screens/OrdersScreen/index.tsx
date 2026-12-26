import { ScreenSkeleton, type ScreenLoadingProps } from "@/components/feedback/Skeleton/ScreenSkeleton";
import { BuyerList } from "@/components/product/BuyerList";
import { Platform, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { purchaseFilters, type PurchaseFilter } from "@/features/orders/utils/purchase-orders";
import { EmptyOrders } from "@/features/orders/components/EmptyOrders";
import { OrderCard } from "@/features/orders/components/OrderCard";
import { OrderReviewSheet } from "@/features/orders/components/OrderReviewSheet";
import { PurchaseOrderFilters } from "@/features/orders/components/PurchaseOrderFilters";
import { PurchaseOrdersToolbar } from "@/features/orders/components/PurchaseOrdersToolbar";
import { PurchaseOrderSearch } from "@/features/orders/components/PurchaseOrderSearch";
import { useOrderActions } from "@/features/orders/hooks/use-order-actions";
import { usePurchaseOrders } from "@/features/orders/hooks/use-purchase-orders";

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
    <View accessibilityElementsHidden={Boolean(actions.reviewOrder)}
      importantForAccessibility={actions.reviewOrder ? "no-hide-descendants" : "auto"} className="flex-1">
      <PurchaseOrdersToolbar />
      <PurchaseOrderFilters state={state} />
      {state.orders.length > 0 ? <PurchaseOrderSearch value={state.query} onChange={state.setQuery} /> : null}
      {!state.visible.length ? <EmptyOrders hasOrders={state.orders.length > 0} query={state.query} onReset={() => { state.setFilter("all"); state.setQuery(""); }} />
        : <BuyerList data={state.visible} keyExtractor={(order) => order.id} resetKey={JSON.stringify([state.filter, state.query])}
        extraData={actions.reviews} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 12, paddingBottom: Platform.OS === "android" ? 112 : 80 }}
        renderItem={({ item }) => <OrderCard order={item} review={actions.reviews[item.id]} onAction={actions.action} onReorder={actions.reorder} onDetails={actions.openDetails} />}
        />}
    </View>
    {actions.reviewOrder ? <OrderReviewSheet order={actions.reviewOrder} onClose={() => actions.setReviewOrder(null)} onSubmit={actions.submit} /> : null}
  </View>;
}

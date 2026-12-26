import { Pressable, ScrollView, Text, View } from "react-native";
import { purchaseFilters } from "@/features/orders/utils/purchase-orders";
import type { usePurchaseOrders } from "@/features/orders/hooks/use-purchase-orders";

export function PurchaseOrderFilters({ state }: { state: ReturnType<typeof usePurchaseOrders> }) {
  return <View className="border-b border-card-border bg-surface">
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 20 }}>
      {purchaseFilters.map(({ id, label }) => <Pressable key={id} testID={`purchase-filter-${id}`} accessibilityRole="button"
        accessibilityLabel={`${label}, ${state.counts[id]} đơn`} accessibilityState={{ selected: state.filter === id }} onPress={() => state.setFilter(id)}
        className={state.filter === id ? "min-h-12 justify-center border-b-2 border-primary" : "min-h-12 justify-center border-b-2 border-transparent"}>
        <Text className={state.filter === id ? "font-vietnam text-label-sm text-primary" : "font-vietnam text-label-sm text-muted"}>{label}{state.counts[id] ? ` (${state.counts[id]})` : ""}</Text>
      </Pressable>)}
    </ScrollView>
  </View>;
}

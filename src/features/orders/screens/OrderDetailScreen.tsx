import { PrimaryBtn } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useBuyerOrders } from "@/features/orders/hooks/use-buyer-orders";
import { OrderDetailContent } from "@/features/orders/components/OrderDetailContent";
import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function OrderDetailScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const order = useBuyerOrders().find((item) => item.id === orderId);
  if (order) return <OrderDetailContent order={order} />;
  return <SafeAreaView className="flex-1 bg-surface-soft" edges={["top", "bottom"]}>
    <StackHeader title="Chi tiết đơn hàng" />
    <View className="flex-1 items-center justify-center gap-3 px-6">
      <Text className="text-center font-vietnam text-body-md text-muted">Không tìm thấy đơn hàng này.</Text>
      <PrimaryBtn title="Quay lại đơn hàng" onPress={() => router.back()} />
    </View>
  </SafeAreaView>;
}

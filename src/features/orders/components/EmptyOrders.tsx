import { CommerceEmptyState } from "@/components/feedback/CommerceEmptyState";
import { router } from "expo-router";
import { Platform, ScrollView } from "react-native";

export function EmptyOrders({ hasOrders, query, onReset }: { hasOrders: boolean; query: string; onReset: () => void }) {
  const searching = Boolean(query.trim());
  return <ScrollView testID={hasOrders ? "orders-no-results" : "orders-empty"} showsVerticalScrollIndicator={false}
    contentContainerStyle={{ flexGrow: 1, paddingBottom: Platform.OS === "android" ? 112 : 24 }}>
    <CommerceEmptyState kind={hasOrders ? "filtered" : "orders"}
      title={!hasOrders ? "Bạn chưa có đơn hàng nào" : searching ? "Không tìm thấy đơn hàng" : "Chưa có đơn hàng phù hợp"}
      description={!hasOrders ? "Bạn chưa thực hiện đơn hàng nào. Khám phá sản phẩm yêu thích và bắt đầu đơn mua đầu tiên nhé!"
        : searching ? "Thử mã đơn, tên shop hoặc sản phẩm khác, hoặc bỏ bộ lọc để xem lại các đơn đã đặt." : "Chưa có đơn ở trạng thái này. Bạn có thể xem lại các đơn mua khác."}
      actionLabel={hasOrders ? "Xem tất cả đơn" : "Khám phá sản phẩm"}
      onAction={hasOrders ? onReset : () => router.navigate("/(tabs)/categories")} />
  </ScrollView>;
}

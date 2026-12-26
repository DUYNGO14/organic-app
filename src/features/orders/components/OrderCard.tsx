import { ProductPhoto } from "@/components/product/ProductPhoto";
import type { OrderReview } from "@/features/orders/components/OrderReviewSheet";
import { PurchaseActionButton } from "@/features/orders/components/PurchaseActionButton";
import { PurchaseProductRow } from "@/features/orders/components/PurchaseProductRow";
import { orderSeller } from "@/features/orders/utils/purchase-orders";
import { type CustomerOrder,type OrderStatus } from "@/fixtures/orders/orders.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { formatPrice } from "@/utils/pricing/format-price";
import { router } from "expo-router";
import { ChevronRight,CircleCheck,Package,Truck } from "lucide-react-native";
import { Pressable,Text,View } from "react-native";

const actionLabels: Record<OrderStatus, string> = {
  "pending-payment": "Xem thanh toán", "awaiting-shipment": "Chi tiết",
  "awaiting-receipt": "Theo dõi", review: "Đánh giá", return: "Xem tiến trình",
};

export function OrderCard({ order, review, onAction, onReorder, onDetails }: {
  order: CustomerOrder; review?: OrderReview; onAction: (order: CustomerOrder) => void; onReorder?: (order: CustomerOrder) => void; onDetails: (order: CustomerOrder) => void;
}) {
  const colors = useAppColors();
  const seller = orderSeller(order);
  const openShop = () => seller.shop ? router.push({ pathname: "/shop/[shopId]", params: { shopId: seller.shop.id } }) : router.push("/shops");
  const Icon = order.status === "awaiting-receipt" ? Truck : order.status === "review" ? CircleCheck : Package;
  const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const statusClass = order.isCancelled ? "font-vietnam text-card-label text-danger"
    : order.status === "pending-payment" ? "font-vietnam text-card-label text-warning"
      : order.status === "return" ? "font-vietnam text-card-label text-danger" : "font-vietnam text-card-label text-primary";
  return <View testID={`purchase-order-${order.id}`} className="mb-3 overflow-hidden rounded-md border border-card-border bg-surface px-3 pb-2">
    <View className="flex-row flex-wrap items-center justify-between gap-2 border-b border-card-border">
      <Pressable accessibilityRole="button" accessibilityLabel={`Gian hàng của đơn ${order.id}: ${seller.name}`} onPress={openShop}
        className="min-h-12 min-w-0 flex-1 flex-row items-center gap-1">
        <Text numberOfLines={2} className="min-w-0 shrink font-vietnam text-label-sm text-ink">{seller.name}</Text>
        <ChevronRight size={13} color={colors.muted} />
      </Pressable>
      <Text className={statusClass}>{review ? "Đã đánh giá" : order.statusLabel}</Text>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel={`Chi tiết đơn ${order.id}`} onPress={() => onDetails(order)} className="min-h-12 justify-center">
      <Text numberOfLines={1} className="font-vietnam text-card-meta text-muted">#{order.id} · {order.placedAt}</Text>
    </Pressable>
    <View className="gap-3">
      {order.items.map((item) => <PurchaseProductRow key={item.product.id} item={item} />)}
    </View>
    <View className="my-3 flex-row items-center gap-2 rounded bg-secondary-container/60 px-2 py-2">
      <Icon size={14} color={colors.primary} />
      <Text numberOfLines={2} className="min-w-0 flex-1 font-vietnam text-card-meta text-on-secondary-container">{order.statusDetail}</Text>
    </View>
    {review ? <View className="mb-3 gap-2 rounded bg-surface-soft p-2">
      <Text className="font-vietnam text-card-label text-primary">Đánh giá của bạn · {review.rating}/5 sao</Text>
      {review.comment ? <Text className="font-vietnam text-body-sm text-ink">{review.comment}</Text> : null}
      {review.photoUris.length ? <View className="flex-row flex-wrap gap-2">{review.photoUris.map((uri, index) =>
        <View key={uri} className="h-12 w-12 overflow-hidden rounded"><ProductPhoto image={uri} label={`Ảnh đánh giá ${index + 1}`} /></View>)}</View> : null}
    </View> : null}
    <View className="gap-1 border-t border-card-border pt-2">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="font-vietnam text-card-meta text-muted">{quantity} sản phẩm</Text>
        <View className="flex-row items-baseline gap-1">
          <Text className="font-vietnam text-card-meta text-ink">Thành tiền:</Text>
          <Text className="font-vietnam text-card-price-compact tabular-nums text-primary">{formatPrice(order.total)}</Text>
        </View>
      </View>
      <Text numberOfLines={1} className="text-right font-vietnam text-card-meta text-muted">{order.paymentMethod}</Text>
      <View className="flex-row flex-wrap justify-end gap-2">
        {order.status === "review" && onReorder ? <PurchaseActionButton label="Mua lại" onPress={() => onReorder(order)} />
          : <PurchaseActionButton label={seller.shop ? "Liên hệ shop" : "Xem gian hàng"} onPress={openShop} />}
        <PurchaseActionButton label={review ? "Chi tiết" : actionLabels[order.status]} primary onPress={() => onAction(order)} />
      </View>
    </View>
  </View>;
}


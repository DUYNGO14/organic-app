import { type CustomerOrder } from "@/fixtures/orders/orders.data";
import { useAppColors } from "@/hooks/use-app-colors";
import {
Check,
Clock3,
Package
} from "lucide-react-native";
import { Text,View } from "react-native";

export const orderSteps = ["Đã đặt", "Chờ xác nhận", "Chờ lấy hàng", "Đang giao", "Hoàn thành"] as const;

export function OrderStatusCard({ order, cancelled }: { order: CustomerOrder; cancelled: boolean }) {
  const colors = useAppColors();
  const activeIndex = order.canCancel ? 1
    : order.status === "pending-payment" ? 0
      : order.status === "awaiting-shipment" ? 2
        : order.status === "awaiting-receipt" ? 3
          : order.status === "review" ? 4 : 3;

  return (
    <View className={`gap-2 rounded-lg border p-3 ${cancelled ? "border-danger/20 bg-danger-container/40" : "border-primary/20 bg-primary-container/20"}`}>
      <View className="flex-row items-center justify-between gap-2">
        <View className={`flex-row items-center gap-1 rounded-full px-2 py-1 ${cancelled ? "bg-danger-container" : "bg-warning-container"}`}>
          {cancelled ? <Package size={12} color={colors.danger} /> : <Clock3 size={12} color={colors.warning} />}
          <Text maxFontSizeMultiplier={1.15} className={`font-vietnam text-card-label ${cancelled ? "text-danger" : "text-warning"}`}>
            {cancelled ? "Đã hủy đơn" : order.statusLabel}
          </Text>
        </View>
        <Text numberOfLines={1} maxFontSizeMultiplier={1.1} className="min-w-0 flex-1 text-right font-vietnam text-card-label text-muted">Đặt lúc {order.placedAt}</Text>
      </View>
      <Text numberOfLines={1} ellipsizeMode="middle" maxFontSizeMultiplier={1.1} className="font-vietnam text-card-label text-muted">Mã đơn #{order.id}</Text>
      <Text maxFontSizeMultiplier={1.15} className="font-vietnam text-label-sm text-ink">
        {cancelled ? order.cancellationReason ?? "Đơn hàng đã được hủy theo yêu cầu của bạn." : order.statusDetail}
      </Text>
      {!cancelled ? <View className="mt-1 gap-0.5">
        {orderSteps.map((step, index) => {
          const complete = index < activeIndex;
          const current = index === activeIndex;
          return <View key={step} className="min-h-7 flex-row items-stretch gap-3">
            <View className="w-4 items-center">
              <View className={`z-10 h-4 w-4 items-center justify-center rounded-full border ${complete ? "border-primary bg-primary" : current ? "border-warning bg-warning-container" : "border-border-strong bg-surface-container"}`}>
                {complete ? <Check color={colors.onPrimary} size={8} strokeWidth={3} /> : null}
                {current ? <View className="h-1.5 w-1.5 rounded-full bg-warning" /> : null}
              </View>
              {index < orderSteps.length - 1 ? <View className={`w-0.5 flex-1 ${index < activeIndex ? "bg-primary" : "bg-border-strong"}`} /> : null}
            </View>
            <Text maxFontSizeMultiplier={1.15} className={`flex-1 pb-2 pt-0.5 font-vietnam text-label-sm ${current ? "text-warning" : complete ? "text-primary" : "text-muted"}`}>{step}</Text>
          </View>;
        })}
      </View> : null}
    </View>
  );
}

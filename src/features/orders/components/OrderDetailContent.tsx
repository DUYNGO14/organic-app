import { IconButton,PrimaryBtn } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useDemoOrderStore } from "@/features/marketplace/public";
import { CancelOrderSheet } from "@/features/orders/components/CancelOrderSheet";
import { InfoRow } from "@/features/orders/components/OrderInfoRow";
import { OrderStatusCard } from "@/features/orders/components/OrderStatusCard";
import { TrackingMap } from "@/features/orders/components/TrackingMap";
import { type CustomerOrder } from "@/fixtures/orders/orders.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppTranslation } from "@/localization/content";
import { formatPrice } from "@/utils/pricing/format-price";
import { Image } from "expo-image";
import {
CircleHelp,
MapPin,
MessageCircle,
Navigation,
Phone,
ReceiptText,
Truck,
UserRound
} from "lucide-react-native";
import { useState } from "react";
import { Linking,Pressable,ScrollView,StyleSheet,Text,View } from "react-native";
import { SafeAreaView,useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
export function OrderDetailContent({ order }: { order: CustomerOrder }) {
  const { t, localize } = useAppTranslation();
  const colors = useAppColors();
  const { bottom } = useSafeAreaInsets();
  const tracking = order.tracking;
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelled, setCancelled] = useState(Boolean(order.isCancelled));

  function confirmCancel(reason: string, details: string) {
    const didCancel = useDemoOrderStore.getState().cancelOrder(order.id, reason, details);
    setCancelOpen(false);
    if(!didCancel) {
      Toast.show({ type: "error", text1: "Không thể hủy đơn", text2: "Nhà vườn đã xác nhận đơn hàng này." });
      return;
    }
    setCancelled(true);
    Toast.show({ type: "success", text1: "Đã hủy đơn hàng", text2: `Đơn #${order.id} đã được hủy.` });
  }

  return (
    <SafeAreaView testID="order-detail-screen" className="flex-1 bg-surface-soft" edges={["top", "bottom", "left", "right"]}>
      <StackHeader title={tracking ? t("orders.orderTracking") : t("orders.orderDetails")}
        rightAction={<IconButton label="Trợ giúp đơn hàng" icon={<CircleHelp color={colors.primary} size={19} />}
          onPress={() => Toast.show({ type: "info", text1: "Trợ giúp đơn hàng", text2: "Liên hệ nhà vườn nếu bạn cần hỗ trợ." })} />} />
      <ScrollView contentContainerStyle={{ padding: 12, paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
        <View className="gap-3">
          <OrderStatusCard order={{ ...order, statusLabel: localize(order.statusLabel), statusDetail: localize(order.statusDetail) }} cancelled={cancelled} />
          {tracking ? (
            <>
              <View className="flex-row items-center justify-between gap-3 rounded-lg bg-primary-container p-4">
                <View className="min-w-0 flex-1">
                  <Text className="font-vietnam text-label-sm text-on-primary-container">{t("orders.estimatedDelivery")}</Text>
                  <Text className="font-vietnam text-title-md text-on-primary-container">{localize(tracking.eta)}</Text>
                  <Text className="font-vietnam text-body-sm text-on-primary-container">{t("orders.left", { distance: tracking.distance })}</Text>
                </View>
                <View className="h-12 w-12 items-center justify-center rounded-full bg-primary">
                  <Truck color={colors.onPrimary} size={23} />
                </View>
              </View>

              <TrackingMap tracking={tracking} />

              <View className="gap-3 rounded-lg border border-card-border bg-surface p-4">
                <View className="flex-row items-center gap-3">
                  <View className="h-12 w-12 items-center justify-center rounded-full bg-surface-container">
                    <UserRound color={colors.primary} size={23} />
                  </View>
                  <View className="min-w-0 flex-1">
                    <Text className="font-vietnam text-body-emphasis text-ink">{tracking.courierName}</Text>
                    <Text className="font-vietnam text-body-sm text-muted">{tracking.vehicle}</Text>
                  </View>
                </View>
                <View className="flex-row gap-2">
                  <PrimaryBtn
                    title={t("orders.callTheDriver")}
                    variant="secondary"
                    className="flex-1"
                    leadingIcon={<Phone color={colors.primary} size={17} />}
                    onPress={() => Linking.openURL(`tel:${tracking.courierPhone.replace(/\s/g, "")}`)}
                  />
                  <Pressable
                    accessibilityRole="button"
                    className="min-h-12 flex-1 flex-row items-center justify-center gap-2 rounded border border-border bg-surface-soft px-3 active:bg-surface-container"
                    onPress={() => Toast.show({ type: "info", text1: t("orders.chatWithTheDriver"), text2: t("orders.chatWillBeAvailableWhenThe") })}
                  >
                    <MessageCircle color={colors.primary} size={17} />
                    <Text className="font-vietnam text-label-md text-primary">{t("orders.message")}</Text>
                  </Pressable>
                </View>
              </View>

              <View className="gap-3 rounded-lg bg-surface-soft p-4">
                <InfoRow icon={<Navigation color={colors.onPrimaryContainer} size={17} />} label={t("orders.currentLocation")} value={tracking.currentLocation} />
                <InfoRow icon={<MapPin color={colors.onPrimaryContainer} size={17} />} label={t("orders.deliverTo")} value={tracking.destination} />
              </View>
            </>
          ) : null}

          <View className="gap-2 rounded-lg border border-card-border bg-surface p-3">
            <Text className="font-vietnam text-label-md text-ink">{order.shopName ?? "Gian hàng"}</Text>
            {order.items.map(({ product, quantity }) => (
              <View key={product.id} className="flex-row items-center gap-3 border-t border-card-border pt-2">
                <View className="h-12 w-12 overflow-hidden rounded bg-surface-container">
                  <Image source={product.image} contentFit="cover" style={StyleSheet.absoluteFill} />
                </View>
                <View className="min-w-0 flex-1">
                  <Text numberOfLines={2} className="font-vietnam text-body-emphasis text-ink">{localize(product.name)}</Text>
                  <Text className="font-vietnam text-body-sm text-muted">x{quantity} · {formatPrice(product.price * quantity)}</Text>
                </View>
              </View>
            ))}
          </View>

          <View className="gap-2 rounded-lg border border-card-border bg-surface p-3">
            <InfoRow icon={<MapPin color={colors.onPrimaryContainer} size={17} />} label={t("cart.deliveryAddress")} value={order.shippingAddress} />
            <InfoRow icon={<ReceiptText color={colors.onPrimaryContainer} size={17} />} label={t("orders.payment")} value={localize(order.paymentMethod)} />
            <View className="gap-2 border-t border-border pt-3">
              <View className="flex-row justify-between gap-2"><Text className="font-vietnam text-label-sm text-muted">Tạm tính</Text><Text className="font-vietnam text-label-sm text-ink">{formatPrice(order.subtotal ?? order.total)}</Text></View>
              {order.shippingFee !== undefined ? <View className="flex-row justify-between gap-2"><Text className="font-vietnam text-label-sm text-muted">Phí vận chuyển</Text><Text className="font-vietnam text-label-sm text-ink">{formatPrice(order.shippingFee)}</Text></View> : null}
              {order.discount ? <View className="flex-row justify-between gap-2"><Text className="font-vietnam text-label-sm text-muted">Giảm giá</Text><Text className="font-vietnam text-label-sm text-primary">−{formatPrice(order.discount)}</Text></View> : null}
              <View className="flex-row items-center justify-between border-t border-border pt-2">
                <Text className="font-vietnam text-label-md text-ink">Tổng thanh toán</Text>
                <Text style={{ fontVariant: ["tabular-nums"] }} className="font-vietnam text-body-emphasis text-primary">{formatPrice(order.total)}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
      <View className="flex-row gap-2 border-t border-card-border bg-surface px-3 pt-3" style={{ paddingBottom: Math.max(bottom, 12) }}>
        {order.canCancel && !cancelled ? <PrimaryBtn title="Hủy đơn hàng" variant="secondary" className="flex-1" onPress={() => setCancelOpen(true)} /> : null}
        <PrimaryBtn title="Liên hệ nhà vườn" leadingIcon={<MessageCircle color={colors.onPrimary} size={16} />}
          className="flex-1" onPress={() => Toast.show({ type: "info", text1: "Liên hệ nhà vườn", text2: "Chat sẽ khả dụng khi gian hàng hỗ trợ trực tuyến." })} />
      </View>
      {cancelOpen && order.canCancel && !cancelled ? <CancelOrderSheet order={order} onClose={() => setCancelOpen(false)} onConfirm={confirmCancel} /> : null}
    </SafeAreaView>
  );
}

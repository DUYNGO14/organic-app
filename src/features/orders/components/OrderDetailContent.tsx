import { useAppTranslation } from "@/localization/content";
import { useTranslation } from "react-i18next";
import { IconButton, PrimaryBtn } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { formatPrice } from "@/utils/format-price";
import { useAppColors } from "@/hooks/use-app-colors";
import Constants from "expo-constants";
import { Image } from "expo-image";
import {
  Check,
  Clock3,
  CircleHelp,
  MapPin,
  MessageCircle,
  Navigation,
  Package,
  Phone,
  ReceiptText,
  Truck,
  UserRound,
} from "lucide-react-native";
import { lazy, Suspense, useMemo, useState, type ReactNode } from "react";
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { NativeViewGestureHandler } from "react-native-gesture-handler";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { useDemoOrderStore } from "@/features/marketplace";
import { CancelOrderSheet } from "./CancelOrderSheet";
import type { CustomerOrder, DeliveryTracking } from "../api/fixtures/orders.data";

// Load the native map only on iOS. The Android app has no Maps SDK key.
const AppleMapView = lazy(async () => ({ default: (await import("expo-maps")).AppleMaps.View }));

function InfoRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <View className="flex-row items-start gap-3">
      <View className="mt-0.5 h-9 w-9 items-center justify-center rounded-full bg-primary-container">{icon}</View>
      <View className="min-w-0 flex-1">
        <Text className="font-vietnam text-label-sm text-muted">{label}</Text>
        <Text className="font-vietnam text-body-sm text-ink">{value}</Text>
      </View>
    </View>
  );
}

function TrackingMapFallback({ tracking }: { tracking: DeliveryTracking }) {
  const { t, localize } = useAppTranslation();
  const colors = useAppColors();

  return (
    <View className="h-56 overflow-hidden rounded-lg border border-border bg-surface-container">
      <View className="absolute left-0 right-0 top-12 h-px rotate-12 bg-border-strong" />
      <View className="absolute left-10 right-4 top-32 h-px -rotate-6 bg-border-strong" />
      <View className="absolute bottom-0 top-0 left-28 w-px rotate-12 bg-border-strong" />
      <View className="absolute left-20 top-24 h-2 w-44 rotate-12 rounded-full bg-primary/60" />
      <View className="absolute left-16 top-20 h-12 w-12 items-center justify-center rounded-full border-4 border-surface bg-primary">
        <Truck color={colors.onPrimary} size={20} />
      </View>
      <View className="absolute right-16 top-32 h-12 w-12 items-center justify-center rounded-full border-4 border-surface bg-cold-container">
        <MapPin color={colors.cold} size={20} />
      </View>
      <View className="absolute bottom-3 left-3 right-3 rounded-md bg-surface/95 p-2">
        <Text numberOfLines={1} className="font-vietnam text-label-sm text-ink">{tracking.currentLocation}</Text>
        <Text className="font-vietnam text-label-sm text-muted">{t("orders.deliveryMap", { updatedAt: localize(tracking.updatedAt) })}</Text>
      </View>
    </View>
  );
}

function TrackingMap({ tracking }: { tracking: DeliveryTracking }) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const showAppleMap = Platform.OS === "ios" && Constants.appOwnership !== "expo";
  const { driverCoordinates, destinationCoordinates } = tracking;

  function openDirections() {
    const origin = `${driverCoordinates.latitude},${driverCoordinates.longitude}`;
    const destination = `${destinationCoordinates.latitude},${destinationCoordinates.longitude}`;
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`;

    void Linking.openURL(url).catch(() => {
      Toast.show({ type: "error", text1: t("orders.couldNotOpenGoogleMaps"), text2: t("farm.pleaseTryAgain") });
    });
  }

  const preview = <TrackingMapFallback tracking={tracking} />;

  return (
    <View className="gap-3">
      {showAppleMap ? (
        <Suspense fallback={preview}>
          <TrackingAppleMap tracking={tracking} />
        </Suspense>
      ) : preview}
      <PrimaryBtn
        fullWidth
        variant="secondary"
        title={t("orders.viewRouteInGoogleMaps")}
        leadingIcon={<Navigation color={colors.primary} size={17} />}
        onPress={openDirections}
      />
    </View>
  );
}

function TrackingAppleMap({ tracking }: { tracking: DeliveryTracking }) {
  const { t, localize } = useAppTranslation();
  const colors = useAppColors();
  const cameraPosition = useMemo(() => ({
    coordinates: {
      latitude: (tracking.driverCoordinates.latitude + tracking.destinationCoordinates.latitude) / 2,
      longitude: (tracking.driverCoordinates.longitude + tracking.destinationCoordinates.longitude) / 2,
    },
    zoom: 14,
  }), [tracking]);
  return (
    <NativeViewGestureHandler disallowInterruption>
      <View className="h-56 overflow-hidden rounded-lg border border-border bg-surface-container">
        <AppleMapView
          style={StyleSheet.absoluteFill}
          cameraPosition={cameraPosition}
          markers={[
            { id: "courier", coordinates: tracking.driverCoordinates, title: t("orders.driverSLocation"), systemImage: "scooter", tintColor: colors.primary },
            { id: "destination", coordinates: tracking.destinationCoordinates, title: t("cart.deliveryAddress"), systemImage: "house.fill", tintColor: colors.cold },
          ]}
          polylines={[{ id: "delivery-route", coordinates: [...tracking.route], color: colors.primary, width: 7 }]}
        />
        <View pointerEvents="none" className="absolute left-3 top-3 rounded-full bg-surface/95 px-3 py-1.5">
          <Text className="font-vietnam text-label-sm text-primary">{localize(tracking.updatedAt)}</Text>
        </View>
      </View>
    </NativeViewGestureHandler>
  );
}

const orderSteps = ["Đã đặt", "Chờ xác nhận", "Chờ lấy hàng", "Đang giao", "Hoàn thành"] as const;

function OrderStatusCard({ order, cancelled }: { order: CustomerOrder; cancelled: boolean }) {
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
    if (!didCancel) {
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

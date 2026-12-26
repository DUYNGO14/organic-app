import { type DeliveryTracking } from "@/fixtures/orders/orders.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppTranslation } from "@/localization/content";
import { lazy,useMemo } from "react";
import { StyleSheet,Text,View } from "react-native";
import { NativeViewGestureHandler } from "react-native-gesture-handler";

export const AppleMapView = lazy(async () => ({ default: (await import("expo-maps")).AppleMaps.View }));

export function TrackingAppleMap({ tracking }: { tracking: DeliveryTracking }) {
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

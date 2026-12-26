import { PrimaryBtn } from "@/components/common";
import { TrackingAppleMap } from "@/features/orders/components/TrackingAppleMap";
import { TrackingMapFallback } from "@/features/orders/components/TrackingMapFallback";
import { type DeliveryTracking } from "@/fixtures/orders/orders.data";
import { useAppColors } from "@/hooks/use-app-colors";
import Constants from "expo-constants";
import {
Navigation
} from "lucide-react-native";
import { Suspense } from "react";
import { useTranslation } from "react-i18next";
import { Linking,Platform,View } from "react-native";
import Toast from "react-native-toast-message";
export function TrackingMap({ tracking }: { tracking: DeliveryTracking }) {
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

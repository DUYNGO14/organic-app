import { type DeliveryTracking } from "@/fixtures/orders/orders.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppTranslation } from "@/localization/content";
import {
MapPin,
Truck
} from "lucide-react-native";
import { Text,View } from "react-native";

export function TrackingMapFallback({ tracking }: { tracking: DeliveryTracking }) {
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

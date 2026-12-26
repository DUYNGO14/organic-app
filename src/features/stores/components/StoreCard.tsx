import { PrimaryBtn } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { getFormattingLocale } from "@/localization";
import { Clock, ExternalLink, MapPin, Phone, Store as StoreIcon } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import type { StoreResult } from "@/features/stores/store-search";

export function StoreCard({
  result: { store, distanceKm },
  onOpenMaps,
}: {
  result: StoreResult;
  onOpenMaps: () => void;
}) {
  const { t } = useTranslation();
  const colors = useAppColors();
  return (
    <View className="mb-3 gap-3 rounded-lg border border-card-border bg-surface p-4">
      <View className="flex-row items-center gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-md bg-surface-container">
          <StoreIcon color={colors.primary} size={20} />
        </View>
        <Text className="flex-1 font-vietnam text-body-emphasis text-ink">{store.name}</Text>
        {distanceKm !== null ? (
          <Text className="rounded-full bg-surface-container px-2 py-1 font-vietnam text-label-sm tabular-nums text-primary">
            {distanceKm < 0.1
              ? t("stores.under100Meters")
              : t("stores.kilometers", {
                  distance: distanceKm.toLocaleString(getFormattingLocale(), { maximumFractionDigits: 1 }),
                })}
          </Text>
        ) : null}
      </View>
      <View className="gap-2">
        <View className="flex-row items-start gap-2">
          <MapPin color={colors.muted} size={16} />
          <Text className="flex-1 font-vietnam text-body-sm text-muted">{store.address}</Text>
        </View>
        <View className="flex-row items-start gap-2">
          <Clock color={colors.muted} size={16} />
          <Text className="flex-1 font-vietnam text-body-sm tabular-nums text-muted">
            {t("stores.hours", { hours: store.hours })}
          </Text>
        </View>
        {store.phone ? (
          <View className="flex-row items-start gap-2">
            <Phone color={colors.muted} size={16} />
            <Text className="flex-1 font-vietnam text-body-sm tabular-nums text-muted">{store.phone}</Text>
          </View>
        ) : null}
      </View>
      <View className="border-t border-card-border pt-2">
        <PrimaryBtn
          fullWidth
          variant="ghost"
          title={t("stores.openMaps")}
          accessibilityLabel={t("stores.openStoreMaps", { name: store.name })}
          trailingIcon={<ExternalLink color={colors.primary} size={16} />}
          onPress={onOpenMaps}
        />
      </View>
    </View>
  );
}

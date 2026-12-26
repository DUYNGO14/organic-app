import { PrimaryBtn } from "@/components/common";
import { FarmSectionProps } from "@/features/farm/components/farm-section.types";
import { forecast, regions } from "@/fixtures/farm/farm.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppTranslation } from "@/localization/content";
import {
  AlarmClock,
  Flower2, Leaf, Map,
  Sprout,
  Trees
} from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
export const regionIcons = [Leaf, Sprout, Flower2, Trees];

export function FarmRegions({ onOpen }: FarmSectionProps) {
  const { t, localize } = useAppTranslation();
  const colors = useAppColors();
  return (
    <View className="gap-4 rounded-lg bg-surface-soft p-4">
      <View className="flex-row items-center gap-2">
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-vietnam text-label-md uppercase text-primary">{t("farm.growingRegions")}</Text>
          <Text accessibilityRole="header" className="font-vietnam text-headline-md text-ink">{t("farm.farmMapAndHarvestCalendar")}</Text>
        </View>
        <Map color={colors.primary} size={25} />
      </View>
      {[regions.slice(0, 2), regions.slice(2)].map((row, rowIndex) => (
        <View key={row[0].title} className="flex-row gap-2">
          {row.map((region, index) => {
            const Icon = regionIcons[rowIndex * 2 + index];
            return (
              <Pressable
                key={localize(region.title)}
                accessibilityRole="button"
                className="min-h-12 min-w-0 flex-1 flex-row items-center gap-2 rounded-lg border border-card-border bg-surface p-2 active:bg-surface-container"
                onPress={() => onOpen({ ...region, description: region.harvest })}
              >
                <View className="h-7 w-7 items-center justify-center rounded bg-primary-container">
                  <Icon color={colors.ink} size={15} />
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="font-vietnam text-body-emphasis text-ink">{localize(region.title)}</Text>
                  <Text className="font-vietnam text-label-sm text-muted">{localize(region.description)}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
      <View className="gap-2 rounded-lg bg-primary p-3">
        <View className="flex-row items-center gap-1.5">
          <AlarmClock color={colors.onPrimary} size={17} />
          <Text className="font-vietnam text-label-md uppercase text-on-primary">{t("farm.upcomingHarvest")}</Text>
        </View>
        <Text className="font-vietnam text-body-emphasis text-on-primary">{t("farm.hanaStrawberriesAndCherryTomatoes")}</Text>
        <PrimaryBtn title={t("farm.viewHarvest")} variant="secondary" onPress={() => onOpen(forecast)} />
      </View>
    </View>
  );
}

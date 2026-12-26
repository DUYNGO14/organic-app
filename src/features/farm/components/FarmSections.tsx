import { IconButton } from "@/components/common";
import { FarmSectionProps } from "@/features/farm/components/farm-section.types";
import { greenhouse } from "@/fixtures/farm/farm.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import {
  Droplet,
  MapPin,
  Maximize,
  Sun, Thermometer,
  Wind
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
const climate = [
  { Icon: Thermometer, value: "18,5°C", label: "farm.temperature" },
  { Icon: Droplet, value: "78%", label: "farm.soilMoisture" },
  { Icon: Sun, value: "2,1 UV", label: "farm.mildSunshine" },
  { Icon: Wind, value: "farm.lightBreeze", label: "farm.windSpeed" },
];

export function FarmOverview({ onOpen }: FarmSectionProps) {
  const { t } = useTranslation();
  const colors = useAppColors();

  return (
    <View className="overflow-hidden rounded-lg border border-card-border bg-surface">
      <View className="aspect-[8/5] min-h-52 justify-between p-3">
        <Image source={greenhouse.image} contentFit="cover" style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={["transparent", colors.photoScrim]}
          locations={[0.3, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View className="flex-row items-start justify-between gap-2">
          <View className="min-w-0 flex-1 flex-row flex-wrap gap-2 py-1">
            <Text className="rounded-full bg-primary px-3 py-1 font-vietnam text-label-md text-on-primary">
              {t("farm.greenhousePhoto")}</Text>
            <Text className="rounded-full bg-surface px-3 py-1 font-vietnam text-label-md text-primary">
              {t("farm.cam02GreenhouseA3")}</Text>
          </View>
          <IconButton
            icon={<Maximize color={colors.onPhoto} size={20} />}
            label={t("farm.viewGreenhousePhotoFullScreen")}
            size="lg"
            className="bg-photo-scrim/70"
            onPress={() => onOpen(greenhouse)}
          />
        </View>
        <View className="gap-1">
          <View className="flex-row items-center gap-1.5">
            <MapPin color={colors.onPhoto} size={16} />
            <Text className="flex-1 font-vietnam text-label-md text-on-photo">{t("farm.lacDuongHighlandsLamDong")}</Text>
          </View>
          <Text className="font-vietnam text-headline-sm text-on-photo">{t("farm.morningHarvestOfHydroponicLettuce")}</Text>
        </View>
      </View>
      <View className="gap-2 p-3">
        <View className="flex-row">
          {climate.map(({ Icon, value, label }, index) => (
            <View key={label} className={`min-w-0 flex-1 items-center gap-1 px-1 ${index ? "border-l border-border" : ""}`}>
              <View className="flex-row flex-wrap items-center justify-center gap-1">
                <Icon color={colors.primary} size={15} />
                <Text className="text-center font-vietnam text-label-lg text-primary">{label === "farm.windSpeed" ? t(value) : value}</Text>
              </View>
              <Text className="text-center font-vietnam text-label-sm text-muted">{t(label)}</Text>
            </View>
          ))}
        </View>
        <Text className="text-center font-vietnam text-label-sm text-muted">{t("farm.illustrativeMicroclimateReadings")}</Text>
      </View>
    </View>
  );
}
export { FarmCommitments } from "@/features/farm/components/FarmCommitments";
export { FarmJournal } from "@/features/farm/components/FarmJournal";
export { FarmRegions } from "@/features/farm/components/FarmRegions";

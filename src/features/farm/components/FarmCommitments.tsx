import { PrimaryBtn } from "@/components/common";
import { FarmSectionProps } from "@/features/farm/components/farm-section.types";
import { certificates, commitments } from "@/fixtures/farm/farm.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppTranslation } from "@/localization/content";
import {
  ArrowRight, Ban,
  ShieldCheck
} from "lucide-react-native";
import { Text, View } from "react-native";
export function FarmCommitments({ onOpen }: FarmSectionProps) {
  const { t, localize } = useAppTranslation();
  const colors = useAppColors();
  return (
    <View className="gap-3 rounded-lg border border-card-border bg-surface p-4">
      <View className="flex-row items-center gap-2">
        <View className="h-10 w-10 items-center justify-center rounded-full bg-surface-container">
          <ShieldCheck color={colors.primary} size={23} />
        </View>
        <Text accessibilityRole="header" className="min-w-0 flex-1 font-vietnam text-headline-sm text-ink">
          {t("farm.ourThreeGrowingCommitments")}</Text>
      </View>
      {commitments.map(({ title, description }) => (
        <View key={localize(title)} className="flex-row items-start gap-2 rounded-lg bg-surface-soft p-3">
          <View className="h-7 w-7 items-center justify-center rounded-full bg-danger-container">
            <Ban color={colors.danger} size={16} />
          </View>
          <View className="min-w-0 flex-1 gap-1">
            <Text className="font-vietnam text-body-emphasis text-ink">{localize(title)}</Text>
            <Text className="font-vietnam text-body-sm text-muted">{localize(description)}</Text>
          </View>
        </View>
      ))}
      <PrimaryBtn title={t("farm.viewCertificationInformation")} variant="ghost" fullWidth onPress={() => onOpen(certificates)}
        trailingIcon={<ArrowRight color={colors.primary} size={16} />} />
    </View>
  );
}

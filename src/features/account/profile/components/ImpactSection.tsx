import { SectionHeading } from "@/features/account/profile/components/SectionHeading";
import { profileImpacts } from "@/fixtures/account/profile.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppTranslation } from "@/localization/content";
import {
  TreePine
} from "lucide-react-native";
import { Text, View } from "react-native";

export function ImpactSection() {
  const { t, localize } = useAppTranslation();
  const colors = useAppColors();

  return (
    <View>
      <SectionHeading
        icon={<TreePine color={colors.secondary} size={21} />}
        title={t("account.minhAnSGreenFootprint")}
        action={
          <Text className="font-vietnam text-label-sm text-muted">
            {t("account.6Months")}
          </Text>
        }
      />
      <View className="flex-row gap-2">
        {profileImpacts.map(({ id, value, unit, label, Icon }) => (
          <View
            key={id}
            className="min-w-0 flex-1 rounded-lg border border-card-border bg-surface p-3"
          >
            <View className="mb-2 h-9 w-9 items-center justify-center rounded-full bg-secondary-container/45">
              <Icon color={colors.secondary} size={18} />
            </View>
            <View className="flex-row items-baseline">
              <Text
                style={{ fontVariant: ["tabular-nums"] }}
                className="font-vietnam text-headline-sm text-primary"
              >
                {value}
              </Text>
              <Text className="font-vietnam text-label-sm text-primary">
                {localize(unit)}
              </Text>
            </View>
            <Text className="mt-1 font-vietnam text-label-sm text-muted">
              {localize(label)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

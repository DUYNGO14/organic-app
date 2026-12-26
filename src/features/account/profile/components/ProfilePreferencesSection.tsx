import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { PreferencesSheet } from "@/features/account/profile/components/PreferencesSheet";

export function ProfilePreferencesSection() {
  const { t } = useTranslation();

  return (
    <View className="gap-1">
      <Text className="px-1 font-vietnam text-label-sm text-muted">
        {t("common.appPreferences")}
      </Text>
      <View className="overflow-hidden rounded-md border border-card-border bg-surface">
        <PreferencesSheet />
      </View>
    </View>
  );
}

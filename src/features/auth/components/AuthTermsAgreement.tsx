import { Checkbox } from "@/components/common";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

type Props = {
  checked: boolean;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function AuthTermsAgreement({ checked, disabled, onCheckedChange }: Props) {
  const { t } = useTranslation();

  return (
    <View className="flex-row items-start gap-2">
      <Checkbox
        accessibilityLabel={t("auth.acceptTheTerms")}
        checked={checked}
        className="shrink-0"
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
      <Text style={{ includeFontPadding: false }} className="min-w-0 flex-1 pt-3.5 font-vietnam text-body-sm text-ink">
        {t("auth.iAgreeToTerms")}{" "}
        <Text accessibilityRole="link" className="text-primary underline" onPress={() => {
          if (!disabled) router.push("/legal/terms");
        }}>{t("auth.termsOfUse")}</Text>{" "}
        {t("auth.andPrivacyPolicy")}{" "}
        <Text accessibilityRole="link" className="text-primary underline" onPress={() => {
          if (!disabled) router.push("/legal/privacy");
        }}>{t("auth.privacyPolicy")}</Text>
      </Text>
    </View>
  );
}

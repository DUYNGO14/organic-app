import {
  assessPassword,
  MIN_STRONG_PASSWORD_LENGTH,
} from "@/features/auth/schemas/password-strength";
import { useAppColors } from "@/hooks/use-app-colors";
import { cn } from "@/lib/cn";
import { Circle, CircleCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

const strengthLevels = {
  empty: {
    label: "auth.empty",
    bar: "bg-border",
    text: "text-muted",
    hint: null,
  },
  weak: {
    label: "auth.weak",
    bar: "bg-danger",
    text: "text-danger",
    hint: "auth.useALongerPasswordAndAvoid",
  },
  medium: {
    label: "auth.medium",
    bar: "bg-warning",
    text: "text-warning",
    hint: "auth.tryAddingMoreCharactersNumbersOr",
  },
  strong: {
    label: "auth.strong",
    bar: "bg-primary",
    text: "text-primary",
    hint: null,
  },
} as const;

export function PasswordStrengthMeter({
  password,
  variant = "inline",
}: {
  password: string;
  variant?: "inline" | "panel";
}) {
  const { t } = useTranslation();
  const { primary, muted } = useAppColors();
  const panel = variant === "panel";
  if (!password && !panel) return null;
  const {
    level,
    characterGroups,
    meetsLength,
    meetsLetterCases,
    metCriteria,
  } = assessPassword(password);
  const { label: labelKey, bar, text, hint } = strengthLevels[level];
  const label = t(labelKey);
  const segmentCount = panel ? 4 : 3;
  const filledSegments = panel ? metCriteria : Math.ceil(metCriteria * 3 / 4);

  function renderRequirement(label: string, met: boolean) {
    const Icon = met ? CircleCheck : Circle;
    return (
      <View
        accessible
        accessibilityLabel={`${label}, ${met ? t("auth.met") : t("auth.notMet")}`}
        className={panel ? "w-[48%] flex-row items-start gap-1" : "flex-row items-start gap-2"}
      >
        <View className={panel ? "h-3.5 items-center justify-center" : "pt-1"} aria-hidden>
          <Icon color={met ? primary : muted} size={panel ? 12 : 16} />
        </View>
        <View className="min-w-0 flex-1">
          <Text
            maxFontSizeMultiplier={1.1}
            style={{ includeFontPadding: false }}
            className={cn(
              panel ? "font-vietnam text-[10px] leading-[14px]" : "font-vietnam text-body-md",
              met ? "text-primary" : "text-muted",
            )}
          >
            {label}
          </Text>
        </View>
      </View>
    );
  }

  const strengthLabel = (
    <View className="flex-row flex-wrap items-center gap-x-1">
      <Text maxFontSizeMultiplier={1.1} style={{ includeFontPadding: false }} className={cn("font-vietnam text-muted", panel ? "text-[10px] leading-[14px]" : "text-label-md")}>
        {t("auth.passwordStrength")}:
      </Text>
      <Text
        maxFontSizeMultiplier={1.1}
        style={{ includeFontPadding: false }}
        accessibilityLabel={t("auth.passwordStrength2", { value: label.toLowerCase() })}
        accessibilityLiveRegion="polite"
        className={cn("font-vietnam", panel ? "text-[10px] leading-[14px]" : "text-label-md", text)}
      >
        {label}
      </Text>
    </View>
  );
  const segments = (
    <View className="flex-row gap-1" aria-hidden>
      {Array.from({ length: segmentCount }, (_, segment) => (
        <View
          key={segment}
          className={cn("h-1 flex-1 rounded-full", segment < filledSegments ? bar : "bg-border")}
        />
      ))}
    </View>
  );

  return (
    <View className={panel ? "gap-1.5" : "gap-2"}>
      {panel ? segments : strengthLabel}
      {panel ? strengthLabel : segments}
      {panel ? (
        <View className="flex-row flex-wrap justify-between gap-y-1">
          {renderRequirement(
            t("auth.atLeastCharacters", {
              minStrongPasswordLength: MIN_STRONG_PASSWORD_LENGTH,
            }),
            meetsLength,
          )}
          {renderRequirement(t("auth.containsAtLeastOneDigit"), characterGroups.digit)}
          {renderRequirement(t("auth.containsUppercaseAndLowercase"), meetsLetterCases)}
          {renderRequirement(t("auth.containsAtLeastOneSpecialCharacter"), characterGroups.symbol)}
        </View>
      ) : null}
      {!panel && hint ? (
        <Text className="font-vietnam text-body-sm text-muted">{t(hint)}</Text>
      ) : null}
    </View>
  );
}

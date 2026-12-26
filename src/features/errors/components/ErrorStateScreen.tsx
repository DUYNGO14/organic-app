import { IconButton, PrimaryBtn } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Headset } from "lucide-react-native";
import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ErrorIllustration } from "@/features/errors/components/ErrorIllustration";

type ErrorStateScreenProps = {
  variant: "not-found" | "server";
  statusCode: number;
  title: string;
  description: string;
  primaryTitle: string;
  secondaryTitle: string;
  onPrimary: () => void;
  onSecondary: () => void;
  onBack?: () => void;
  primaryLoading?: boolean;
  secondaryDisabled?: boolean;
};

export function ErrorStateScreen({
  variant,
  statusCode,
  title,
  description,
  primaryTitle,
  secondaryTitle,
  onPrimary,
  onSecondary,
  onBack,
  primaryLoading = false,
  secondaryDisabled = false,
}: ErrorStateScreenProps) {
  const { t } = useTranslation();
  const colors = useAppColors();

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <View className="h-12 flex-row items-center justify-between border-b border-card-border px-3">
        {onBack ? (
          <IconButton
            label={t("common.back")}
            icon={<ArrowLeft color={colors.primary} size={21} />}
            onPress={onBack}
          />
        ) : <View className="h-11 w-11" />}
        <Text className="font-vietnam text-title-md text-primary">{statusCode}</Text>
        <IconButton
          label={t("common.adigoSupport")}
          icon={<Headset color={colors.primary} size={20} />}
          onPress={() => router.push("/support-center")}
        />
      </View>
      <ScrollView
        className="flex-1"
        contentContainerClassName="min-h-full justify-center px-6 py-6"
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full max-w-sm self-center items-center">
          <ErrorIllustration variant={variant} />
          <Text className="font-vietnam text-display-lg text-primary">{statusCode}</Text>
          <Text
            accessibilityRole="header"
            className="mt-3 text-center font-vietnam text-headline-sm text-ink"
          >
            {title}
          </Text>
          <Text
            accessibilityRole="alert"
            className="mt-2 max-w-xs text-center font-vietnam text-body-md text-muted"
          >
            {description}
          </Text>
          <View className="mt-8 w-full gap-2">
            <PrimaryBtn
              fullWidth
              title={primaryTitle}
              onPress={onPrimary}
              loading={primaryLoading}
            />
            <PrimaryBtn
              fullWidth
              title={secondaryTitle}
              variant="secondary"
              onPress={onSecondary}
              disabled={secondaryDisabled || primaryLoading}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

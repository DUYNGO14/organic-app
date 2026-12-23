import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RefreshCw } from "lucide-react-native";
import { PrimaryBtn } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { SessionErrorIllustration } from "../components/SessionErrorIllustration";

type SessionErrorScreenProps = {
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
  onContinueAsGuest: () => void;
};

export function SessionErrorScreen({
  message,
  isRetrying,
  onRetry,
  onContinueAsGuest,
}: SessionErrorScreenProps) {
  const { t } = useTranslation();
  const colors = useAppColors();

  return (
    <SafeAreaView className="flex-1 bg-primary-container">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full max-w-lg flex-1 self-center overflow-hidden rounded-[32px] border border-primary/10 bg-surface px-6 py-8">
          <View
            pointerEvents="none"
            className="absolute -right-20 -top-28 h-64 w-64 rounded-full border border-primary/10"
          />
          <View
            pointerEvents="none"
            className="absolute -bottom-36 -left-24 h-80 w-80 rounded-full border border-primary/10"
          />
          <View className="flex-1 items-center justify-center pb-10 pt-4">
            <SessionErrorIllustration />
            <Text
              accessibilityRole="header"
              className="mt-6 text-center font-vietnam text-display-lg text-ink"
            >
              {t("auth.sessionErrorTitle")}
            </Text>
            <Text
              accessibilityRole="alert"
              className="mt-3 max-w-xs text-center font-vietnam text-body-lg text-ink"
            >
              {message}
            </Text>
            <Text className="mt-3 max-w-xs text-center font-vietnam text-body-md text-muted">
              {t("auth.sessionErrorHint")}
            </Text>
          </View>
          <View className="w-full max-w-xs gap-3 self-center">
            <PrimaryBtn
              fullWidth
              title={t("auth.retrySession")}
              onPress={onRetry}
              loading={isRetrying}
              leadingIcon={<RefreshCw size={18} color={colors.onPrimary} />}
            />
            <PrimaryBtn
              fullWidth
              title={t("auth.continueAsGuest")}
              onPress={onContinueAsGuest}
              disabled={isRetrying}
              variant="ghost"
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

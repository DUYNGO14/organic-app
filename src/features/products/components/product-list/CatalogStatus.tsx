import { PrimaryBtn } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { useTranslation } from "react-i18next";
import { ActivityIndicator,Text,View } from "react-native";

export function CatalogStatus({
  message,
  loading,
  onRetry,
}: {
  message: string;
  loading?: boolean;
  onRetry?: () => void;
}) {
  const { t } = useTranslation();
  const { primary } = useAppColors();

  return (
    <View className="items-center gap-2 px-4 py-6" accessibilityLiveRegion="polite">
      {loading ? <ActivityIndicator color={primary} /> : null}
      <Text className="text-center font-vietnam text-body-sm text-muted">{message}</Text>
      {onRetry ? (
        <PrimaryBtn
          className="self-center"
          title={t("cart.tryAgain")}
          variant="secondary"
          onPress={onRetry}
        />
      ) : null}
    </View>
  );
}

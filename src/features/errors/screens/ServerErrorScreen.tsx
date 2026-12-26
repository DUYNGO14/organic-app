import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ErrorStateScreen } from "@/features/errors/components/ErrorStateScreen";

export function ServerErrorScreen({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <ErrorStateScreen
      variant="server"
      statusCode={500}
      title={t("common.serverErrorTitle")}
      description={t("common.serverErrorDescription")}
      primaryTitle={t("common.tryAgain")}
      secondaryTitle={t("common.goToAdigoHome")}
      onPrimary={onRetry}
      onSecondary={() => router.replace("/")}
      onBack={() => router.back()}
    />
  );
}

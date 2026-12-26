import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ErrorStateScreen } from "@/features/errors/components/ErrorStateScreen";

export function NotFoundScreen() {
  const { t } = useTranslation();
  return (
    <ErrorStateScreen
      variant="not-found"
      statusCode={404}
      title={t("common.pageNotFound")}
      description={t("common.theLinkMayHaveBeenMoved")}
      primaryTitle={t("common.goToAdigoHome")}
      secondaryTitle={t("common.back")}
      onPrimary={() => router.replace("/")}
      onBack={() => router.back()}
      onSecondary={() => router.replace("/")}
    />
  );
}

import { ErrorStateScreen } from "@/features/errors";
import { useTranslation } from "react-i18next";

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

  return (
    <ErrorStateScreen
      variant="server"
      statusCode={500}
      title={t("common.serverErrorTitle")}
      description={message || t("common.serverErrorDescription")}
      primaryTitle={t("auth.retrySession")}
      secondaryTitle={t("auth.continueAsGuest")}
      onPrimary={onRetry}
      onSecondary={onContinueAsGuest}
      primaryLoading={isRetrying}
    />
  );
}

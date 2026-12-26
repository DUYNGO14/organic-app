import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { ActivityIndicator, Text, View } from "react-native";
import { PrimaryBtn } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { getSellerErrorMessage } from "@/features/seller/shared/utils/seller-errors";

export function SellerQueryState({ loading, error, retry, empty = "Không tìm thấy hồ sơ." }: {
  loading?: boolean; error?: unknown; retry?: () => void; empty?: string;
}) {
  useTranslation();
  const colors = useAppColors();
  return <View className="flex-1 items-center justify-center gap-4 p-6">
    {loading ? <ActivityIndicator color={colors.primary} /> :
      <Text accessibilityRole={error ? "alert" : undefined} className="font-vietnam text-body-md text-muted">
        {localizeContent(error ? getSellerErrorMessage(error, "Không thể tải dữ liệu hồ sơ.") : empty)}
      </Text>}
    {!loading && error && retry ? <PrimaryBtn title={localizeContent("uiText.tryAgain", "Thử lại")} onPress={retry} /> : null}
  </View>;
}

import { ActivityIndicator, Text, View } from "react-native";
import { PrimaryBtn } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { getSellerErrorMessage } from "../../seller-errors";

export function SellerQueryState({ loading, error, retry, empty = "Không tìm thấy hồ sơ." }: {
  loading?: boolean; error?: unknown; retry?: () => void; empty?: string;
}) {
  const colors = useAppColors();
  return <View className="flex-1 items-center justify-center gap-4 p-6">
    {loading ? <ActivityIndicator color={colors.primary} /> :
      <Text accessibilityRole={error ? "alert" : undefined} className="font-vietnam text-body-md text-muted">
        {error ? getSellerErrorMessage(error, "Không thể tải dữ liệu hồ sơ.") : empty}
      </Text>}
    {!loading && error && retry ? <PrimaryBtn title="Thử lại" onPress={retry} /> : null}
  </View>;
}

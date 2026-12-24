import { PrimaryBtn } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { ActivityIndicator, Text, View } from "react-native";

export function HomeFeedStatus({ loading, message, onRetry }: { loading?: boolean; message: string; onRetry?: () => void }) {
  const colors = useAppColors();
  return <View className="items-center gap-3 px-4 py-6" accessibilityLiveRegion="polite">
    {loading ? <ActivityIndicator color={colors.primary} /> : null}
    <Text className="text-center font-vietnam text-body-sm text-muted">{message}</Text>
    {onRetry ? <PrimaryBtn title="Thử lại" variant="secondary" onPress={onRetry} /> : null}
  </View>;
}

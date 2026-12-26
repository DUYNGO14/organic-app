import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import { getSellerErrorMessage, hasSellerHistory, type SellerOnboardingStatus } from "@/features/seller/public";
import { ProfileSellerRegistrationCard } from "@/features/account/profile/components/ProfileSellerRegistrationCard";
import { ProfileSellerStatusCard } from "@/features/account/profile/components/ProfileSellerStatusCard";

export function ProfileSellerEntry({
  status,
  loading,
  error,
  retry,
  onSupport,
}: {
  status?: SellerOnboardingStatus;
  loading: boolean;
  error: unknown;
  retry: () => void;
  onSupport?: () => void;
}) {
  const colors = useAppColors();
  const hasCenter = status && (hasSellerHistory(status) || status.nextAction !== "START_APPLICATION");
  if (loading) {
    return (
      <View className="my-3 min-h-16 flex-row items-center gap-3 rounded-md border border-card-border bg-surface p-4">
        <ActivityIndicator color={colors.primary} />
        <Text className="font-vietnam text-body-md text-muted">Đang tải trạng thái gian hàng…</Text>
      </View>
    );
  }
  if (error) {
    return (
      <Pressable accessibilityRole="button" onPress={retry} className="my-3 gap-2 rounded-md bg-surface-soft p-4">
        <Text className="font-vietnam text-body-md text-danger">{getSellerErrorMessage(error, "Không thể tải trạng thái gian hàng.")}</Text>
        <Text className="font-vietnam text-label-md text-primary">Thử tải lại</Text>
      </Pressable>
    );
  }
  if (!status) return null;
  return hasCenter ? <ProfileSellerStatusCard status={status} onSupport={onSupport} /> : <ProfileSellerRegistrationCard />;
}

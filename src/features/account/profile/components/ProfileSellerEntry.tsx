import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import { ChevronRight, Store } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { getSellerErrorMessage, hasSellerHistory, type SellerOnboardingStatus } from "@/features/seller";

export function ProfileSellerEntry({
  status,
  loading,
  error,
  retry,
}: {
  status?: SellerOnboardingStatus;
  loading: boolean;
  error: unknown;
  retry: () => void;
}) {
  useTranslation();
  const colors = useAppColors();
  const center =
    status &&
    (hasSellerHistory(status) || status.nextAction !== "START_APPLICATION");
  if (loading)
    return (
      <Text className="mt-4 font-vietnam text-body-md text-muted">{localizeContent("\n        Đang tải trạng thái gian hàng…\n      ")}</Text>
    );
  if (error)
    return (
      <Pressable
        accessibilityRole="button"
        onPress={retry}
        className="my-3 rounded-xl bg-surface-soft p-4"
      >
        <Text className="font-vietnam text-body-md text-danger">
          {getSellerErrorMessage(error, "Không thể tải trạng thái gian hàng.")}
        </Text>
        <Text className="mt-2 font-vietnam text-label-lg text-primary">{localizeContent("\n          Thử lại\n        ")}</Text>
      </Pressable>
    );
  if (!status) return null;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        router.push(center ? "/seller-center" : "/seller-registration")
      }
      className="my-3 flex-row items-center gap-3 rounded-xl border border-card-border bg-surface p-4 active:bg-surface-soft"
    >
      <Store color={colors.primary} size={24} />
      <View className="flex-1">
        <Text className="font-vietnam text-body-emphasis text-ink">
          {center ? localizeContent("uiText.sellerCenter", "Trung tâm người bán") : localizeContent("uiText.registerAShop", "Đăng ký gian hàng")}
        </Text>
        <Text className="font-vietnam text-body-sm text-muted">
          {status.seller?.shopInfo?.name ||
            (center
              ? localizeContent("uiText.trackApplicationStatusAndHistory", "Theo dõi trạng thái và lịch sử hồ sơ")
              : localizeContent("uiText.startYourShopRegistration", "Bắt đầu đăng ký gian hàng của bạn"))}
        </Text>
      </View>
      <ChevronRight color={colors.muted} size={20} />
    </Pressable>
  );
}

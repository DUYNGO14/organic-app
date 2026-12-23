import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { PrimaryBtn } from "@/components/common/index";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import { Check } from "lucide-react-native";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function SellerRegistrationSuccess({ code }: { code?: string }) {
  useTranslation();
  const colors = useAppColors();
  return <SafeAreaView className="flex-1 items-center justify-center bg-canvas px-6">
    <View className="h-16 w-16 items-center justify-center rounded-full bg-secondary-container"><Check color={colors.primary} size={32} /></View>
    <Text className="mt-5 font-vietnam text-headline-md text-ink">{localizeContent("uiText.applicationUnderReview", "Đang xét duyệt hồ sơ")}</Text>
    <Text className="mt-2 text-center font-vietnam text-body-md text-muted">{localizeContent("uiText.yourApplicationHasBeenSubmittedYouCanTrackItsStatusInTheSellerCenter", "Hồ sơ đã được gửi. Bạn có thể theo dõi trạng thái tại Trung tâm người bán.")}</Text>
    {code ? <Text className="mt-4 font-vietnam text-label-md text-primary">{localizeContent("Mã hồ sơ: ")}{code}</Text> : null}
    <PrimaryBtn className="mt-8" title={localizeContent("uiText.backToProfile", "Về Hồ sơ")} onPress={() => router.replace("/(tabs)/profile")} />
  </SafeAreaView>;
}

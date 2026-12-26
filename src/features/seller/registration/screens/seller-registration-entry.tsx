import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { PrimaryBtn } from "@/components/common";
import { Redirect } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";
import { getSellerErrorMessage } from "@/features/seller/shared/utils/seller-errors";
import { useSellerStatus } from "@/features/seller/shared/hooks/use-seller-status";
import { useSellerApplication } from "@/features/seller/application/hooks/use-seller-application";
import { useSellerOnboardingConfig } from "@/features/seller/shared/hooks/use-seller-onboarding-config";
import SellerRegistrationScreen from "@/features/seller/registration/screens/SellerRegistrationScreen";

export default function SellerRegistrationEntry() {
  useTranslation();
  const status = useSellerStatus();
  const config = useSellerOnboardingConfig();
  const resume =
    status.data?.nextAction === "CONTINUE_APPLICATION" ||
    status.data?.nextAction === "UPDATE_APPLICATION";
  const id = resume ? status.data?.application?.id : undefined;
  const detail = useSellerApplication(id);
  const error =
    (!status.data && status.error) ||
    (!config.data && config.error) ||
    (resume && !detail.data && detail.error);
  if (error)
    return (
      <View className="flex-1 justify-center gap-4 bg-canvas p-6">
        <Text className="font-vietnam text-body-md text-danger">
          {getSellerErrorMessage(error, "Không thể tải hồ sơ.")}
        </Text>
        <PrimaryBtn
          title={localizeContent("uiText.tryAgain", "Thử lại")}
          onPress={() => {
            void status.refetch();
            void config.refetch();
            if (id) void detail.refetch();
          }}
        />
      </View>
    );
  if (status.isPending || config.isPending || (id && detail.isPending))
    return (
      <View className="flex-1 justify-center bg-canvas">
        <ActivityIndicator />
      </View>
    );
  if (!config.data || !status.data)
    return <Text>{localizeContent("uiText.registrationDataIsUnavailable", "Không có dữ liệu đăng ký.")}</Text>;
  if (status.data.nextAction !== "START_APPLICATION" && !resume)
    return <Redirect href="/seller-center" />;
  if (resume && !id)
    return <Text>{localizeContent("uiText.applicationIdNotFoundPleaseReturnToProfile", "Không tìm thấy mã hồ sơ. Vui lòng quay lại Hồ sơ.")}</Text>;
  return (
    <SellerRegistrationScreen
      initialApplication={detail.data}
      config={config.data}
    />
  );
}

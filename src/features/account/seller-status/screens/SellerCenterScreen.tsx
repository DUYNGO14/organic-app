import { PrimaryBtn } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useAppColors } from "@/hooks/use-app-colors";
import { getSellerErrorMessage } from "../../seller-errors";
import { SellerApplicationStatus } from "../components/SellerApplicationStatus";
import { Store } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSellerStatus } from "../hooks/use-seller-status";
import { isActiveSeller } from "../schemas/seller-status.schema";

export default function SellerCenterScreen() {
  const { t } = useTranslation();
  const colors = useAppColors();
  const status = useSellerStatus();
  const seller = isActiveSeller(status.data) ? status.data?.seller : null;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
      <StackHeader title={t("account.sellerCenter")} />
      {status.isPending ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : status.isError ? (
        <View className="flex-1 justify-center gap-4 px-6">
          <Text accessibilityRole="alert" className="font-vietnam text-body-md text-danger">
            {getSellerErrorMessage(status.error, "Không thể tải trạng thái gian hàng.")}
          </Text>
          <PrimaryBtn title={t("account.sellerStatusRetry")} onPress={() => { void status.refetch(); }} />
        </View>
      ) : seller ? (
        <View className="gap-4 p-4">
          <SellerApplicationStatus status={status.data} />
          <View className="items-start gap-3 rounded-xl border border-card-border bg-surface p-5">
            <View className="h-12 w-12 items-center justify-center rounded-md bg-primary-container">
              <Store color={colors.primary} size={24} />
            </View>
            <Text className="font-vietnam text-headline-sm text-ink">
              {seller.shopInfo?.name || t("account.sellerCenter")}
            </Text>
            <Text className="font-vietnam text-body-md text-muted">
              {t("account.sellerCode", { code: seller.code ?? seller.id })}
            </Text>
            <Text className="font-vietnam text-label-md text-primary">
              {t("account.sellerActive")}
            </Text>
          </View>
        </View>
      ) : (
        <SellerApplicationStatus status={status.data} />
      )}
    </SafeAreaView>
  );
}

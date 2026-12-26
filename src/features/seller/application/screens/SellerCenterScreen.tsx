import { useTranslation } from "react-i18next";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { History } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StackHeader } from "@/components/layout";
import { useAppColors } from "@/hooks/use-app-colors";
import { localizeContent } from "@/localization/content";
import { SellerNavigationRow } from "@/features/seller/shared/components/SellerNavigationRow";
import { SellerQueryState } from "@/features/seller/shared/components/SellerQueryState";
import { SellerRegistrationPrompt } from "@/features/seller/application/components/SellerRegistrationPrompt";
import { SellerApplicationStatus } from "@/features/seller/shared/components/SellerApplicationStatus";
import { useSellerStatus } from "@/features/seller/shared/hooks/use-seller-status";
import { SellerWorkspaceHome } from "@/features/seller/shop/screens/SellerWorkspaceHome";

export default function SellerCenterScreen() {
  useTranslation();
  const query = useSellerStatus();
  const colors = useAppColors();
  const status = query.data;
  if (status?.seller) return <SellerWorkspaceHome />;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
      <StackHeader title={localizeContent("uiText.sellerCenter", "Trung tâm người bán")} />
      {!status ? (
        <SellerQueryState loading={query.isPending} error={query.error} retry={() => void query.refetch()} />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 16 }}
          refreshControl={
            <RefreshControl
              refreshing={query.isRefetching}
              onRefresh={() => void query.refetch()}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        >
          {query.isError ? <SellerQueryState error={query.error} retry={() => void query.refetch()} /> : null}
          <View className="gap-1">
            <Text className="font-vietnam text-title-md text-ink">
              {status.application ? "Trạng thái hồ sơ gian hàng" : "Bán hàng cùng ADIGO"}
            </Text>
            <Text className="font-vietnam text-body-md text-muted">
              {status.application
                ? "Theo dõi hồ sơ và các bước tiếp theo ngay tại đây."
                : "Tạo gian hàng để bắt đầu đăng sản phẩm và quản lý đơn bán."}
            </Text>
          </View>
          {status.application ? <SellerApplicationStatus status={status} /> : <SellerRegistrationPrompt />}
          <SellerNavigationRow
            icon={History}
            title={localizeContent("uiText.applicationHistory", "Lịch sử hồ sơ")}
            subtitle={localizeContent("uiText.viewPastApplicationsAndUpdates", "Xem các hồ sơ đăng ký và cập nhật đã tạo")}
            onPress={() => router.push("/seller-application-history")}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

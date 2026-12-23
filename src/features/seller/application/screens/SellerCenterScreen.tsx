import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { ScrollView, RefreshControl, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StackHeader } from "@/components/layout/index";
import { SellerApplicationStatus } from "../components/SellerApplicationStatus";
import { SellerNavigationRow } from "../components/SellerNavigationRow";
import { SellerQueryState } from "../components/SellerQueryState";
import { useSellerStatus } from "../hooks/use-seller-status";
import { History, ShieldCheck } from "lucide-react-native";
import { SellerWorkspaceHome } from "../../shop/screens/SellerWorkspaceHome";

export default function SellerCenterScreen() {
  useTranslation();
  const query = useSellerStatus();
  const status = query.data;
  if (status?.seller) return <SellerWorkspaceHome />;
  const approvedId = status?.seller?.applicationId;
  return <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
    <StackHeader title={localizeContent("uiText.sellerApplication", "Hồ sơ nhà bán hàng")} />
    {!status ? <SellerQueryState loading={query.isPending} error={query.error} retry={() => void query.refetch()} /> :
      <ScrollView contentContainerStyle={{ padding: 20 }} refreshControl={
        <RefreshControl refreshing={query.isRefetching} onRefresh={() => {
          void query.refetch();
        }} />}>
        {query.isError ? <SellerQueryState error={query.error} retry={() => void query.refetch()} /> : null}
        {status.seller ? <View className="mb-5 gap-2">
          <Text className="font-vietnam text-headline-sm text-ink">{localizeContent(status.seller.shopInfo?.name || "Gian hàng của bạn")}</Text>
          <Text className="font-vietnam text-body-md text-muted">{status.seller.code}</Text>
          <Text className="font-vietnam text-label-lg text-primary">
            {{ ACTIVE: localizeContent("uiText.active", "Đang hoạt động"), SUSPENDED: localizeContent("uiText.suspended", "Đang tạm ngưng"), CLOSED: localizeContent("uiText.closed", "Đã đóng") }[status.seller.status]}
          </Text>
        </View> : null}
        <SellerApplicationStatus status={status} />
        {approvedId ? <SellerNavigationRow icon={ShieldCheck} title={localizeContent("uiText.approvedLegalDocuments", "Hồ sơ pháp lý đã duyệt")} subtitle={localizeContent("uiText.viewCurrentRegistrationInformation", "Xem thông tin đăng ký hiện hành")}
          onPress={() => router.push({ pathname: "/seller-application-detail", params: { applicationId: approvedId } })} /> : null}
        <SellerNavigationRow icon={History} title={localizeContent("uiText.applicationHistory", "Lịch sử hồ sơ")} subtitle={localizeContent("uiText.viewPastApplicationsAndUpdates", "Xem các hồ sơ đăng ký và cập nhật đã tạo")}
          onPress={() => router.push("/seller-application-history")} />
      </ScrollView>}
  </SafeAreaView>;
}

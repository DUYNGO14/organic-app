import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ShieldCheck } from "lucide-react-native";
import { RefreshControl, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StackHeader } from "@/components/layout";
import { useAppColors } from "@/hooks/use-app-colors";
import { localizeContent } from "@/localization/content";
import { SellerApplicationStatus } from "@/features/seller/shared/components/SellerApplicationStatus";
import { SellerNavigationRow } from "@/features/seller/shared/components/SellerNavigationRow";
import { SellerQueryState } from "@/features/seller/shared/components/SellerQueryState";
import { useSellerStatus } from "@/features/seller/shared/hooks/use-seller-status";
import { SellerOverview } from "@/features/seller/shared/components/analytics/SellerOverview";
import { SellerWorkspaceQuickActions } from "@/features/seller/shop/components/SellerWorkspaceQuickActions";
import { SellerWorkspaceShopCard } from "@/features/seller/shop/components/SellerWorkspaceShopCard";
import { SellerWorkspaceUnavailable } from "@/features/seller/shop/components/SellerWorkspaceUnavailable";

export function SellerWorkspaceHome() {
  useTranslation();
  const query = useSellerStatus();
  const colors = useAppColors();
  const status = query.data;
  const active = status?.seller?.status === "ACTIVE";
  const applicationId = status?.seller?.applicationId;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
      <StackHeader title={localizeContent("uiText.sellerCenter", "Trung tâm người bán")} />
      {!status ? (
        <SellerQueryState loading={query.isPending} error={query.error} retry={() => void query.refetch()} />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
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
          <SellerWorkspaceShopCard status={status} />
          {status.seller && !active ? <SellerWorkspaceUnavailable status={status} /> : null}
          {active ? (
            <>
              {status.application?.isProfileUpdate ? <SellerApplicationStatus status={status} /> : null}
              <SellerOverview />
              <SellerWorkspaceQuickActions />
              {applicationId ? (
                <SellerNavigationRow
                  icon={ShieldCheck}
                  title={localizeContent("uiText.approvedLegalDocuments", "Hồ sơ pháp lý đã duyệt")}
                  subtitle={localizeContent("uiText.viewCurrentRegistrationInformation", "Xem thông tin đăng ký hiện hành")}
                  onPress={() => router.push({ pathname: "/seller-application-detail", params: { applicationId } })}
                />
              ) : null}
            </>
          ) : (
            <SellerNavigationRow
              icon={ShieldCheck}
              title={localizeContent("uiText.applicationHistory", "Lịch sử hồ sơ")}
              subtitle={localizeContent("uiText.viewPastApplicationsAndUpdates", "Xem các hồ sơ đăng ký và cập nhật đã tạo")}
              onPress={() => router.push("/seller-application-history")}
            />
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

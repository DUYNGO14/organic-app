import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import {
  BarChart3,
  CircleAlert,
  ClipboardList,
  PackagePlus,
  ShelvingUnit,
  ShieldCheck,
  Store,
} from "lucide-react-native";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StackHeader } from "@/components/layout";
import { useSellerStatus } from "../../application/hooks/use-seller-status";
import { SellerNavigationRow } from "../../application/components/SellerNavigationRow";
import { SellerQueryState } from "../../application/components/SellerQueryState";
import { SellerOverview } from "../../analytics/components/SellerOverview";

export function SellerWorkspaceHome() {
  useTranslation();
  const colors = useAppColors(),
    query = useSellerStatus(),
    status = query.data;
  const active = status?.seller?.status === "ACTIVE",
    approvedId = status?.seller?.applicationId;
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
      <StackHeader
        title={localizeContent("uiText.sellerCenter", "Trung tâm người bán")}
      />
      {!status ? (
        <SellerQueryState
          loading={query.isPending}
          error={query.error}
          retry={() => void query.refetch()}
        />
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
          {query.isError ? (
            <SellerQueryState
              error={query.error}
              retry={() => void query.refetch()}
            />
          ) : null}
          <View className="mb-5 flex-row items-center gap-3 rounded-lg border border-card-border p-3">
            <View className="h-12 w-12 items-center justify-center rounded-md bg-primary-container">
              <Store size={23} color={colors.primary} />
            </View>
            <View className="flex-1 gap-1">
              <Text className="font-vietnam text-title-md text-ink">
                {status.seller?.shopInfo?.name || "Shop ADIGO"}
              </Text>
              <Text className="font-vietnam text-body-sm text-muted">
                {status.seller?.code} ·{" "}
                {active
                  ? "Đang hoạt động"
                  : status.seller?.status === "SUSPENDED"
                    ? "Đang tạm ngưng"
                    : "Đã đóng"}
              </Text>
            </View>
          </View>
          {status.seller?.status === "SUSPENDED" ? (
            <View className="mb-4 flex-row gap-3 rounded-lg bg-danger-container p-4">
              <CircleAlert color={colors.danger} size={21} />
              <View className="flex-1 gap-1">
                <Text className="font-vietnam text-label-md text-danger">
                  Gian hàng đang tạm ngưng
                </Text>
                <Text className="font-vietnam text-body-md text-ink">
                  {status.seller.suspensionReason ||
                    "Một số thao tác bán hàng chưa khả dụng. Vui lòng liên hệ hỗ trợ."}
                </Text>
              </View>
            </View>
          ) : null}
          {active ? (
            <>
              <SellerOverview />
              <Text className="mb-1 font-vietnam text-title-md text-ink">
                Quản lý gian hàng
              </Text>
              <SellerNavigationRow
                icon={Store}
                title="Thông tin shop"
                subtitle="Tên, mô tả, logo và ảnh bìa"
                onPress={() => router.push("/seller-shop")}
              />
              <SellerNavigationRow
                icon={ClipboardList}
                title="Quản lý đơn hàng"
                subtitle="Theo dõi và xử lý đơn · Dữ liệu minh họa"
                onPress={() => router.push("/seller-orders")}
              />
              <SellerNavigationRow
                icon={BarChart3}
                title="Thống kê doanh thu"
                subtitle="Doanh thu, biểu đồ và sản phẩm bán chạy"
                onPress={() => router.push("/seller-analytics")}
              />
              <SellerNavigationRow
                icon={PackagePlus}
                title="Quản lý sản phẩm"
                subtitle="Thêm sản phẩm, giá và trạng thái bán"
                onPress={() => router.push("/seller-products")}
              />
              <SellerNavigationRow
                icon={ShelvingUnit}
                title="Quản lý kho hàng"
                subtitle="Địa chỉ kho, giờ hoạt động và vận chuyển"
                onPress={() => router.push("/seller-warehouse")}
              />
              {approvedId ? (
                <SellerNavigationRow
                  icon={ShieldCheck}
                  title="Hồ sơ pháp lý đã duyệt"
                  subtitle="Thông tin đăng ký hiện hành"
                  onPress={() =>
                    router.push({
                      pathname: "/seller-application-detail",
                      params: { applicationId: approvedId },
                    })
                  }
                />
              ) : null}
            </>
          ) : (
            <View className="rounded-lg border border-card-border p-4">
              <Text className="font-vietnam text-body-md text-muted">
                Các thao tác quản lý sẽ khả dụng khi gian hàng được kích hoạt.
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

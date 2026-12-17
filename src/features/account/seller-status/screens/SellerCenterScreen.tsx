import { ScrollView, RefreshControl, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StackHeader } from "@/components/layout";
import { SellerApplicationStatus } from "../components/SellerApplicationStatus";
import { SellerNavigationRow } from "../components/SellerNavigationRow";
import { SellerQueryState } from "../components/SellerQueryState";
import { useSellerStatus } from "../hooks/use-seller-status";
import { History, ShieldCheck } from "lucide-react-native";

export default function SellerCenterScreen() {
  const query = useSellerStatus();
  const status = query.data;
  const approvedId = status?.seller?.applicationId;
  return <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
    <StackHeader title="Trung tâm người bán" />
    {!status ? <SellerQueryState loading={query.isPending} error={query.error} retry={() => void query.refetch()} /> :
      <ScrollView contentContainerStyle={{ padding: 20 }} refreshControl={
        <RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />}>
        {query.isError ? <SellerQueryState error={query.error} retry={() => void query.refetch()} /> : null}
        {status.seller ? <View className="mb-5 gap-2">
          <Text className="font-vietnam text-headline-sm text-ink">{status.seller.shopInfo?.name || "Gian hàng của bạn"}</Text>
          <Text className="font-vietnam text-body-md text-muted">{status.seller.code}</Text>
          <Text className="font-vietnam text-label-lg text-primary">
            {{ ACTIVE: "Đang hoạt động", SUSPENDED: "Đang tạm ngưng", CLOSED: "Đã đóng" }[status.seller.status]}
          </Text>
        </View> : null}
        <SellerApplicationStatus status={status} />
        {approvedId ? <SellerNavigationRow icon={ShieldCheck} title="Hồ sơ pháp lý đã duyệt" subtitle="Xem thông tin đăng ký hiện hành"
          onPress={() => router.push({ pathname: "/seller-application-detail", params: { applicationId: approvedId } })} /> : null}
        <SellerNavigationRow icon={History} title="Lịch sử hồ sơ" subtitle="Xem các hồ sơ đăng ký và cập nhật đã tạo"
          onPress={() => router.push("/seller-application-history")} />
      </ScrollView>}
  </SafeAreaView>;
}

import { FlashList } from "@shopify/flash-list";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { History } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StackHeader } from "@/components/layout";
import { PrimaryBtn } from "@/components/common";
import { useSellerApplication } from "../../seller-registration/hooks/use-seller-application";
import { sellerObjectIdSchema } from "../../seller-registration/schemas/seller-onboarding.schema";
import { useSellerStatus } from "../hooks/use-seller-status";
import { SellerQueryState } from "../components/SellerQueryState";
import { ApplicationBadge } from "../components/ApplicationBadge";
import { ApplicationInformation } from "../components/ApplicationInformation";
import { ApplicationDocuments } from "../components/ApplicationDocuments";
import { ApplicationTimelineSheet } from "../components/ApplicationTimelineSheet";
import { SellerNavigationRow } from "../components/SellerNavigationRow";
import { canResumeApplication, sellerDate } from "../utils/seller-presentation";

export default function SellerDetailScreen() {
  const params = useLocalSearchParams<{ applicationId?: string }>();
  const parsed = sellerObjectIdSchema.safeParse(params.applicationId);
  const query = useSellerApplication(parsed.success ? parsed.data : undefined);
  const status = useSellerStatus();
  const app = query.data;
  const [showTimeline, setShowTimeline] = useState(false);
  const editable = app && canResumeApplication(status.data, app.id);
  return <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
    <StackHeader title="Chi tiết hồ sơ" />
    {!parsed.success ? <SellerQueryState empty="Mã hồ sơ không hợp lệ." /> :
      !app ? <SellerQueryState loading={query.isPending} error={query.error} retry={() => void query.refetch()} /> :
        <FlashList data={[] as { id: string }[]} keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 20 }} renderItem={() => null}
          refreshing={query.isRefetching} onRefresh={() => { void query.refetch(); void status.refetch(); }}
          ListHeaderComponent={<View>
            {query.isError ? <SellerQueryState error={query.error} retry={() => void query.refetch()} /> : null}
            <View className="mb-6 gap-3 rounded-xl bg-surface-soft p-5">
              <Text className="font-vietnam text-title-md text-ink">Hồ sơ {app.code || app.id}</Text>
              <ApplicationBadge status={app.status} />
              <Text className="font-vietnam text-body-md text-muted">{app.isProfileUpdate ? "Cập nhật pháp lý" : "Đăng ký mới"} · {app.submittedAt ? "Gửi" : "Tạo"} ngày {sellerDate(app.submittedAt || app.createdAt)}</Text>
              {app.review?.reason ? <Text className="font-vietnam text-body-md text-warning">{app.review.reason}</Text> : null}
              {app.review?.issues?.map((issue, i) => <Text key={i} className="font-vietnam text-body-md text-danger">{issue.message}</Text>)}
            </View>
            <ApplicationInformation app={app} />
            <ApplicationDocuments documents={app.documents} />
            <SellerNavigationRow icon={History} title="Xem tiến trình"
              subtitle="Theo dõi các cập nhật của hồ sơ"
              onPress={() => setShowTimeline(true)} />
          </View>}
          ListEmptyComponent={<Text className="font-vietnam text-body-md text-muted">Chưa có lịch sử xử lý.</Text>} />}
    {editable ? <View className="border-t border-border p-4"><PrimaryBtn title="Tiếp tục chỉnh sửa hồ sơ"
      onPress={() => router.push("/seller-registration")} /></View> : null}
    {showTimeline && app ? <ApplicationTimelineSheet app={app} onClose={() => setShowTimeline(false)} /> : null}
  </SafeAreaView>;
}

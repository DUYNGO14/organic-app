import { router } from "expo-router";
import { ArrowRight, Clock3, Store } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import { localizeContent } from "@/localization/content";
import type { SellerOnboardingStatus } from "@/features/seller";

const applicationLabels: Record<string, string> = {
  APPROVED: "Đã duyệt",
  DRAFT: "Bản nháp",
  SUBMITTED: "Đã gửi hồ sơ",
  UNDER_REVIEW: "Đang xét duyệt",
  CHANGES_REQUIRED: "Cần bổ sung thông tin",
  REJECTED: "Đã từ chối",
  CANCELLED: "Đã hủy",
};

export function ProfileSellerStatusCard({ status }: { status: SellerOnboardingStatus }) {
  const colors = useAppColors();
  const applicationStatus = status.application?.status;
  const pending = applicationStatus === "SUBMITTED" || applicationStatus === "UNDER_REVIEW";
  const label = applicationStatus ? applicationLabels[applicationStatus] : undefined;
  const name = status.application?.shopInfo?.name || status.seller?.shopInfo?.name;
  const sellerState = status.seller?.status;
  const title = sellerState === "SUSPENDED"
    ? "Gian hàng đang tạm ngưng"
    : sellerState === "CLOSED"
      ? "Gian hàng đã đóng"
      : pending ? "Yêu cầu mở gian hàng đang chờ duyệt" : "Trung tâm người bán";
  const statusLabel = sellerState === "SUSPENDED" ? "Tạm ngưng" : sellerState === "CLOSED" ? "Đã đóng" : label;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push("/seller-center")}
      className={`my-3 gap-3 rounded-md border p-4 active:opacity-80 ${pending ? "border-warning/30 bg-warning-container" : "border-card-border bg-surface"}`}
    >
      <View className="flex-row items-start gap-3">
        <View className={`h-10 w-10 items-center justify-center rounded ${pending ? "bg-surface" : "bg-primary-container"}`}>
          {pending ? <Clock3 size={20} color={colors.warning} /> : <Store size={20} color={colors.primary} />}
        </View>
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-vietnam text-label-lg text-ink">{title}</Text>
          <Text numberOfLines={2} className="font-vietnam text-body-sm text-muted">
            {name || statusLabel || "Theo dõi trạng thái và lịch sử hồ sơ"}
          </Text>
        </View>
        {statusLabel ? (
          <Text className={`rounded-full px-2 py-1 font-vietnam text-label-sm ${pending ? "bg-surface text-warning" : "bg-surface-soft text-muted"}`}>
            {statusLabel}
          </Text>
        ) : null}
      </View>
      <View className="min-h-12 flex-row items-center justify-between border-t border-border/70 pt-2">
        <Text className="font-vietnam text-label-md text-primary">
          {localizeContent("uiText.openSellerCenter", "Mở trung tâm người bán")}
        </Text>
        <ArrowRight size={18} color={colors.primary} />
      </View>
    </Pressable>
  );
}

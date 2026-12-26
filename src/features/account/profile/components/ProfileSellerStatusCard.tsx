import { router } from "expo-router";
import { Clock3, Eye, PhoneCall, Store } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import { type SellerOnboardingStatus } from "@/features/seller/public";

const applicationLabels: Record<string, string> = {
  APPROVED: "Đã duyệt",
  DRAFT: "Bản nháp",
  SUBMITTED: "Đã gửi hồ sơ",
  UNDER_REVIEW: "Đang xét duyệt",
  CHANGES_REQUIRED: "Cần bổ sung thông tin",
  REJECTED: "Đã từ chối",
  CANCELLED: "Đã hủy",
};

export function ProfileSellerStatusCard({ status, onSupport }: { status: SellerOnboardingStatus; onSupport?: () => void }) {
  const colors = useAppColors();
  const application = status.application;
  const pending = application?.status === "SUBMITTED" || application?.status === "UNDER_REVIEW";
  const label = application ? applicationLabels[application.status] : undefined;
  const name = application?.shopInfo?.name || status.seller?.shopInfo?.name;
  const sellerState = status.seller?.status;
  const title = sellerState === "SUSPENDED" ? "Gian hàng đang tạm ngưng"
    : sellerState === "CLOSED" ? "Gian hàng đã đóng"
      : pending ? "Yêu cầu mở gian hàng đang chờ duyệt" : "Trạng thái đăng ký gian hàng";
  const date = formatApplicationDate(application?.firstSubmittedAt || application?.submittedAt || application?.createdAt);
  const openApplication = () => application?.id
    ? router.push({ pathname: "/seller-application-detail", params: { applicationId: application.id } })
    : router.push("/seller-center");

  return (
    <View testID="profile-seller-entry" className={`my-3 gap-3 rounded-md border p-4 ${pending ? "border-warning/30 bg-warning-container" : "border-card-border bg-surface"}`}>
      <View className="flex-row items-start gap-2">
        {pending ? <Clock3 size={18} color={colors.warning} /> : <Store size={18} color={colors.primary} />}
        <View className="min-w-0 flex-1 gap-1">
          <Text className={`font-vietnam text-label-lg ${pending ? "text-warning" : "text-ink"}`}>{title}</Text>
          {name ? <Text numberOfLines={1} className="font-vietnam text-body-sm text-muted">{name}</Text> : null}
          {application?.code ? <Text className="font-vietnam text-body-sm text-muted">Mã hồ sơ · {application.code}</Text> : null}
          {date ? <Text className="font-vietnam text-body-sm text-muted">{pending ? "Đã gửi " : "Cập nhật "}{date}</Text> : null}
          {application?.review?.reason ? <Text className="font-vietnam text-body-sm text-danger">{application.review.reason}</Text> : null}
        </View>
        {label ? <Text className={`rounded-full px-2 py-1 font-vietnam text-label-sm ${pending ? "bg-surface text-warning" : "bg-surface-soft text-muted"}`}>{label}</Text> : null}
      </View>
      <View className="flex-row gap-2">
        <Pressable accessibilityRole="button" onPress={openApplication} className={`min-h-12 flex-1 flex-row items-center justify-center gap-1 rounded border px-2 ${pending ? "border-warning text-warning" : "border-border-strong"}`}>
          <Eye size={15} color={pending ? colors.warning : colors.primary} />
          <Text numberOfLines={1} className={`font-vietnam text-label-sm ${pending ? "text-warning" : "text-primary"}`}>{application ? "Xem hồ sơ" : "Mở trung tâm"}</Text>
        </Pressable>
        {onSupport ? (
          <Pressable accessibilityRole="button" onPress={onSupport} className="min-h-12 flex-1 flex-row items-center justify-center gap-1 rounded border border-primary px-2">
            <PhoneCall size={15} color={colors.primary} />
            <Text numberOfLines={1} className="font-vietnam text-label-sm text-primary">Liên hệ hỗ trợ</Text>
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" onPress={() => router.push("/seller-application-history")} className="min-h-12 flex-1 flex-row items-center justify-center gap-1 rounded border border-primary px-2">
            <Clock3 size={15} color={colors.primary} />
            <Text numberOfLines={1} className="font-vietnam text-label-sm text-primary">Lịch sử hồ sơ</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function formatApplicationDate(value?: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return undefined;
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(Date.parse(value));
}

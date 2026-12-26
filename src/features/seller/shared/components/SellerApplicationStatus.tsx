import { router } from "expo-router";
import { Eye, FileClock, PencilLine } from "lucide-react-native";
import { Text, Pressable, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import { localizeContent } from "@/localization/content";
import type { SellerOnboardingStatus } from "@/features/seller/contracts/seller-status.schema";
import { sellerDate } from "@/features/seller/shared/utils/seller-presentation";
import { ApplicationBadge } from "@/features/seller/shared/components/ApplicationBadge";

export function SellerApplicationStatus({ status }: { status: SellerOnboardingStatus }) {
  const app = status.application;
  const colors = useAppColors();
  if (!app) return null;
  const pending = ["SUBMITTED", "UNDER_REVIEW"].includes(app.status);
  const needsAction = ["CHANGES_REQUIRED", "DRAFT"].includes(app.status);
  const title = app.isProfileUpdate
    ? "Cập nhật hồ sơ pháp lý"
    : pending ? "Yêu cầu mở gian hàng đang được xét duyệt" : app.shopInfo?.name || "Hồ sơ đăng ký gian hàng";
  const date = app.firstSubmittedAt || app.submittedAt || app.createdAt;
  const dateLabel = app.firstSubmittedAt || app.submittedAt ? "Đã gửi ngày " : "Tạo ngày ";
  const background = pending ? "bg-warning-container" : app.status === "REJECTED" ? "bg-danger-container" : "bg-surface";

  return (
    <View className={`gap-4 rounded-lg border border-card-border p-4 ${background}`}>
      <View className="gap-3">
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <Text className="flex-1 font-vietnam text-title-md text-ink">{title}</Text>
          <ApplicationBadge status={app.status} />
        </View>
        {app.shopInfo?.name && app.shopInfo.name !== title ? (
          <Text className="font-vietnam text-body-md text-muted">{app.shopInfo.name}</Text>
        ) : null}
        <Text className="font-vietnam text-body-md text-muted">
          {pending
            ? "Hồ sơ đang được kiểm tra. Bạn có thể xem thông tin và lịch sử xử lý tại đây."
            : needsAction
              ? "Hồ sơ cần được hoàn thiện trước khi tiếp tục xét duyệt."
              : app.status === "REJECTED"
                ? "Hồ sơ chưa được duyệt. Mở chi tiết để xem lý do và hướng xử lý."
                : app.status === "CANCELLED"
                  ? "Hồ sơ đã hủy. Bạn vẫn có thể xem lại nội dung và lịch sử xử lý."
                  : "Theo dõi các cập nhật mới nhất của hồ sơ gian hàng."}
        </Text>
        {app.code || date ? (
          <View className="gap-1 border-t border-border/70 pt-3">
            {app.code ? <Text className="font-vietnam text-body-sm text-muted">Mã hồ sơ · {app.code}</Text> : null}
            {date ? <Text className="font-vietnam text-body-sm text-muted">{dateLabel}{sellerDate(date, true)}</Text> : null}
          </View>
        ) : null}
        {app.review?.reason ? (
          <Text className="font-vietnam text-body-md text-danger">{app.review.reason}</Text>
        ) : null}
      </View>
      <View className="flex-row gap-2">
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: "/seller-application-detail", params: { applicationId: app.id } })}
          className="min-h-12 flex-1 flex-row items-center justify-center gap-2 rounded-md border border-border-strong bg-surface px-3 active:bg-surface-soft"
        >
          <Eye size={17} color={colors.primary} />
          <Text className="font-vietnam text-label-md text-primary">Xem hồ sơ</Text>
        </Pressable>
        {needsAction && status.nextAction !== "START_APPLICATION" ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/seller-registration")}
            className="min-h-12 flex-1 flex-row items-center justify-center gap-2 rounded-md bg-primary px-3 active:opacity-80"
          >
            <PencilLine size={17} color={colors.onPrimary} />
            <Text className="font-vietnam text-label-md text-on-primary">Tiếp tục hồ sơ</Text>
          </Pressable>
        ) : null}
      </View>
      {pending ? (
        <View className="flex-row items-center gap-2">
          <FileClock size={16} color={colors.warning} />
          <Text className="flex-1 font-vietnam text-body-sm text-muted">
            Trạng thái được cập nhật khi có kết quả xét duyệt.
          </Text>
        </View>
      ) : null}
      {status.nextAction === "START_APPLICATION" && !status.hasSeller ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/seller-registration")}
          className="min-h-12 items-center justify-center rounded-md bg-primary px-4 active:opacity-80"
        >
          <Text className="font-vietnam text-label-md text-on-primary">
            {localizeContent("uiText.startANewApplication", "Đăng ký hồ sơ mới")}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

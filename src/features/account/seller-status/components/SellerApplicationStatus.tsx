import { Text, View } from "react-native";
import { router } from "expo-router";
import { PrimaryBtn } from "@/components/common";
import type { SellerOnboardingStatus } from "../schemas/seller-status.schema";

const labels = {
  START_APPLICATION: "Bạn có thể bắt đầu đăng ký gian hàng.",
  CONTINUE_APPLICATION: "Bạn có hồ sơ chưa hoàn tất.",
  UPDATE_APPLICATION: "Hồ sơ cần cập nhật thông tin.",
  WAIT_FOR_REVIEW: "Hồ sơ đang chờ xét duyệt.",
  VIEW_REJECTION: "Hồ sơ đã bị từ chối.",
  OPEN_SELLER_CENTER: "Gian hàng đang hoạt động.",
  SELLER_SUSPENDED: "Gian hàng đang bị tạm ngưng.",
  SELLER_CLOSED: "Gian hàng đã đóng.",
};
export function SellerApplicationStatus({ status }: { status?: SellerOnboardingStatus }) {
  const canEdit = status && ["START_APPLICATION", "CONTINUE_APPLICATION", "UPDATE_APPLICATION"].includes(status.nextAction);
  return <View className="gap-4 p-6">
    <Text className="font-vietnam text-body-md text-ink">{status ? labels[status.nextAction] : "Chưa có thông tin gian hàng."}</Text>
    {status?.application?.code ? <Text className="font-vietnam text-body-sm text-muted">Mã hồ sơ: {status.application.code}</Text> : null}
    {status?.application?.review?.reason ? <Text className="font-vietnam text-body-md text-danger">{status.application.review.reason}</Text> : null}
    {canEdit ? <PrimaryBtn title={status.nextAction === "START_APPLICATION" ? "Đăng ký gian hàng" : "Tiếp tục hồ sơ"} onPress={() => router.push("/seller-registration")} /> : null}
  </View>;
}

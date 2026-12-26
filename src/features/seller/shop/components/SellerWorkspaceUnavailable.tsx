import { CircleAlert } from "lucide-react-native";
import { Text, View } from "react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import type { SellerOnboardingStatus } from "@/features/seller/contracts/seller-status.schema";

export function SellerWorkspaceUnavailable({ status }: { status: SellerOnboardingStatus }) {
  const colors = useAppColors();
  const suspended = status.seller?.status === "SUSPENDED";
  const title = suspended ? "Gian hàng đang tạm ngưng" : "Gian hàng đã đóng";
  const detail = suspended
    ? status.seller?.suspensionReason || "Một số thao tác bán hàng đang tạm khóa."
    : "Các thao tác quản lý bán hàng hiện không khả dụng.";
  const tone = suspended ? "warning" : "danger";
  const background = suspended ? "bg-warning-container" : "bg-danger-container";
  const foreground = suspended ? colors.warning : colors.danger;
  return (
    <View className={`mb-4 flex-row items-start gap-3 rounded-lg p-4 ${background}`}>
      <CircleAlert size={20} color={foreground} />
      <View className="flex-1 gap-1">
        <Text className={`font-vietnam text-label-md ${tone === "warning" ? "text-warning" : "text-danger"}`}>{title}</Text>
        <Text className="font-vietnam text-body-md text-ink">{detail}</Text>
      </View>
    </View>
  );
}

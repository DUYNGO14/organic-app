import { Text, View } from "react-native";
import { useAppTranslation } from "@/localization/content";
import { applicationLabels } from "@/features/seller/shared/utils/seller-presentation";

export function ApplicationBadge({ status }: { status: string }) {
  const { localize } = useAppTranslation();
  const tone = status === "APPROVED" ? "bg-primary-container" :
    ["SUBMITTED", "UNDER_REVIEW", "CHANGES_REQUIRED"].includes(status) ? "bg-warning-container" :
    status === "REJECTED" ? "bg-danger-container" : "bg-surface-container";
  const ink = status === "APPROVED" ? "text-primary" :
    ["SUBMITTED", "UNDER_REVIEW", "CHANGES_REQUIRED"].includes(status) ? "text-warning" :
    status === "REJECTED" ? "text-danger" : "text-muted";
  return <View className={`self-start rounded-full px-3 py-1 ${tone}`}>
    <Text className={`font-vietnam text-label-md ${ink}`}>{localize(applicationLabels[status] ?? status)}</Text>
  </View>;
}

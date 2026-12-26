import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import type { SellerApplicationHistory } from "@/features/seller/contracts/seller-application-results.schema";
import { ApplicationBadge } from "@/features/seller/shared/components/ApplicationBadge";
import { sellerDate } from "@/features/seller/shared/utils/seller-presentation";

export function ApplicationHistoryItem({ item }: { item: SellerApplicationHistory["items"][number] }) {
  useTranslation();
  return <Pressable accessibilityRole="button" accessibilityLabel={`${localizeContent("uiText.viewApplication", "Xem hồ sơ")} ${item.code}`}
    onPress={() => router.push({ pathname: "/seller-application-detail", params: { applicationId: item.id } })}
    className="mb-4 gap-3 rounded-xl bg-surface-soft p-5 active:bg-surface-container">
    <View className="flex-row flex-wrap items-center justify-between gap-2">
      <Text className="font-vietnam text-body-sm text-muted">{item.code}</Text>
      <ApplicationBadge status={item.status} />
    </View>
    <Text className="font-vietnam text-title-md text-ink">{item.shopInfo?.name || localizeContent("uiText.shopApplication", "Hồ sơ gian hàng")}</Text>
    {item.isProfileUpdate !== undefined ? <Text className="font-vietnam text-body-md text-muted">
      {item.isProfileUpdate ? localizeContent("uiText.legalInformationUpdate", "Cập nhật pháp lý") : localizeContent("uiText.newRegistration", "Đăng ký mới")}
    </Text> : null}
    {item.review?.reason ? <Text className="font-vietnam text-body-md text-warning">{item.review.reason}</Text> : null}
    <Text className="font-vietnam text-body-md text-muted">
      {item.submittedAt ? localizeContent("Gửi ngày ") : localizeContent("Tạo ngày ")}{sellerDate(item.submittedAt || item.createdAt)}
    </Text>
  </Pressable>;
}

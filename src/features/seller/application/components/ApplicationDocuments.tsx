import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { Text, View } from "react-native";
import type { SellerApplication } from "../schemas/seller-application.schema";

const labels: Record<string, string> = {
  IDENTITY_FRONT: "CCCD mặt trước", IDENTITY_BACK: "CCCD mặt sau",
  HOUSEHOLD_REGISTRATION: "Chứng nhận đăng ký hộ kinh doanh",
  BUSINESS_REGISTRATION: "Chứng nhận đăng ký doanh nghiệp",
  AUTHORIZATION_DOCUMENT: "Giấy ủy quyền", OTHER: "Giấy tờ khác",
};
export function ApplicationDocuments({ documents }: { documents: SellerApplication["documents"] }) {
  useTranslation();
  return <View className="my-6 gap-3">
    <Text className="font-vietnam text-label-lg text-muted">{localizeContent("uiText.documents", "GIẤY TỜ")}</Text>
    {documents?.length ? documents.map((doc, index) =>
      <View key={doc.type + index} className="rounded-lg bg-surface-soft p-4">
        <Text className="font-vietnam text-body-emphasis text-ink">{localizeContent(labels[doc.type] || doc.type)}</Text>
        <Text className="font-vietnam text-body-md text-muted">{doc.mediaIds.length}{localizeContent(" tệp đã lưu")}</Text>
      </View>) : <Text className="font-vietnam text-body-md text-muted">{localizeContent("uiText.noDocumentsYet", "Chưa có giấy tờ.")}</Text>}
    {documents?.length ? <Text className="font-vietnam text-body-sm text-muted">{localizeContent("uiText.previewingSavedDocumentsIsNotAvailableYet", "Chưa hỗ trợ xem trước giấy tờ đã lưu.")}</Text> : null}
  </View>;
}

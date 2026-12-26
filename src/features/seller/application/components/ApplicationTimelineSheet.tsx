import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { AppSheet } from "@/components/common/BottomSheet";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import type { SellerApplication } from "@/features/seller/contracts/seller-application.schema";
import { ApplicationTimeline } from "@/features/seller/application/components/ApplicationTimeline";

export function ApplicationTimelineSheet({ app, onClose }: {
  app: SellerApplication; onClose: () => void;
}) {
  useTranslation();
  return <AppSheet onDismiss={onClose} snapPoints={["70%"]} header={{
    title: localizeContent("uiText.reviewTimeline", "Tiến trình xử lý"),
    subtitle: app.code ? `${localizeContent("uiText.application", "Hồ sơ")} ${app.code}` : undefined,
  }}>
    <BottomSheetScrollView contentContainerStyle={{ paddingTop: 16 }}>
      <ApplicationTimeline status={app.status} timeline={app.timeline} reason={app.review?.reason} />
    </BottomSheetScrollView>
  </AppSheet>;
}

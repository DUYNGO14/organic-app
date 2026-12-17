import { AppSheet } from "@/components/common/BottomSheet";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import type { SellerApplication } from "../../seller-registration/schemas/seller-application.schema";
import { ApplicationTimeline } from "./ApplicationTimeline";

export function ApplicationTimelineSheet({ app, onClose }: {
  app: SellerApplication; onClose: () => void;
}) {
  return <AppSheet onDismiss={onClose} snapPoints={["70%"]} header={{
    title: "Tiến trình xử lý",
    subtitle: app.code ? `Hồ sơ ${app.code}` : undefined,
  }}>
    <BottomSheetScrollView contentContainerStyle={{ paddingTop: 16 }}>
      <ApplicationTimeline status={app.status} timeline={app.timeline} reason={app.review?.reason} />
    </BottomSheetScrollView>
  </AppSheet>;
}

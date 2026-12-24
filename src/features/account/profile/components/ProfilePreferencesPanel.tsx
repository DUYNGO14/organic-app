import { AppSheet } from "@/components/common/BottomSheet";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { PreferencesSheet } from "./PreferencesSheet";

export function ProfilePreferencesPanel({ onClose }: { onClose: () => void }) {
  return <AppSheet onDismiss={onClose} header={{ title: "Cài đặt" }} snapPoints={["50%"]}>
    <BottomSheetScrollView contentContainerStyle={{ padding: 12 }}><PreferencesSheet /></BottomSheetScrollView>
  </AppSheet>;
}

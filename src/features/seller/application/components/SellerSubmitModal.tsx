import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { useRef, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Checkbox, PrimaryBtn } from "@/components/common/index";

type Props = {
  visible: boolean;
  applicationCode: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
};

export function SellerSubmitModal({ visible, ...props }: Props) {
  return visible ? <OpenSellerSubmitModal {...props} /> : null;
}

function OpenSellerSubmitModal({ applicationCode, onClose, onConfirm, onOpenTerms, onOpenPrivacy }: Omit<Props, "visible">) {
  useTranslation();
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [confirmedInformation, setConfirmedInformation] = useState(false);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  async function confirm() {
    if (inFlight.current || !acceptedTerms || !confirmedInformation) return;
    inFlight.current = true;
    setBusy(true);
    try {
      await onConfirm();
    } catch {
      // The parent reports the failure after dismissing this dialog.
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return <Modal transparent visible animationType="fade" onRequestClose={() => { if (!busy) onClose(); }}>
    <SafeAreaView className="flex-1 justify-center bg-photo-scrim/60 px-4" edges={["top", "bottom"]}>
      <Pressable className="absolute inset-0" accessibilityLabel={localizeContent("uiText.closeConfirmationDialog", "Đóng hộp xác nhận")} onPress={() => { if (!busy) onClose(); }} />
      <View accessibilityViewIsModal className="max-h-full w-full max-w-sm self-center overflow-hidden rounded-lg bg-surface">
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 16 }}>
          <Text accessibilityRole="header" className="font-vietnam text-headline-sm text-ink">{localizeContent("uiText.confirmApplicationSubmission", "Xác nhận gửi hồ sơ")}</Text>
          <Text className="font-vietnam text-body-md text-muted">{localizeContent("\n            Hồ sơ ")}{applicationCode}{localizeContent(" sẽ được gửi xét duyệt sau khi bạn xác nhận.\n          ")}</Text>
          <View>
            <Checkbox checked={acceptedTerms} disabled={busy} onCheckedChange={setAcceptedTerms}
              label={localizeContent("uiText.iAgreeToTheSellerTermsAndPrivacyPolicy", "Tôi đồng ý với Điều khoản Nhà bán hàng và Chính sách riêng tư.")} />
            <View className="ml-8 mt-1 flex-row flex-wrap gap-x-4 gap-y-2">
              <Text accessibilityRole="link" className="font-vietnam text-body-sm text-primary underline" onPress={() => { if (!busy) onOpenTerms(); }}>{localizeContent("uiText.sellerTerms", "Điều khoản Nhà bán hàng")}</Text>
              <Text accessibilityRole="link" className="font-vietnam text-body-sm text-primary underline" onPress={() => { if (!busy) onOpenPrivacy(); }}>{localizeContent("uiText.privacyPolicy", "Chính sách riêng tư")}</Text>
            </View>
          </View>
          <Checkbox checked={confirmedInformation} disabled={busy} onCheckedChange={setConfirmedInformation}
            label={localizeContent("uiText.iConfirmTheApplicationInformationIsAccurateAndAgreeToSubmitItForReview", "Tôi xác nhận thông tin hồ sơ chính xác và đồng ý gửi xét duyệt.")} />
          <View className="gap-2">
            <PrimaryBtn fullWidth title={localizeContent("uiText.confirmSubmission", "Xác nhận gửi")} loading={busy}
              disabled={busy || !acceptedTerms || !confirmedInformation} onPress={() => void confirm()} />
            <PrimaryBtn fullWidth title={localizeContent("uiText.reviewAgain", "Kiểm tra lại")} variant="secondary" disabled={busy} onPress={onClose} />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  </Modal>;
}

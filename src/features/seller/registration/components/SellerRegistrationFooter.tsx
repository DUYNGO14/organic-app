import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { View, useWindowDimensions } from "react-native";
import { PrimaryBtn } from "@/components/common/index";

export function SellerRegistrationFooter({ step, busy, blocked, onPrevious, onNext, onHeight }: {
  step: number; busy: boolean;
  blocked: boolean; onPrevious: () => void; onNext: () => void;
  onHeight: (height: number) => void;
}) {
  useTranslation();
  const { width, fontScale } = useWindowDimensions();
  const stacked = width / fontScale < 400;
  return <View onLayout={e => onHeight(e.nativeEvent.layout.height)}
    className="gap-3 border-t border-border bg-surface px-4 py-3">
    <View className={stacked ? "gap-2" : "flex-row items-stretch gap-3"}>
      {step > 1 ? <View className={stacked ? "" : "flex-1"}>
        <PrimaryBtn fullWidth title={localizeContent("uiText.previousStep", "Bước trước")} disabled={busy} variant="secondary"
          labelClassName="text-center shrink" onPress={onPrevious} />
      </View> : null}
      <View className={stacked ? "" : "flex-1"}>
        <PrimaryBtn fullWidth title={step === 4 ? localizeContent("uiText.saveAndViewApplication", "Lưu và xem hồ sơ") : step === 2 ? localizeContent("uiText.next", "Tiếp theo") : localizeContent("uiText.saveAndContinue", "Lưu và tiếp tục")}
          loading={busy} disabled={blocked} labelClassName="text-center shrink" onPress={onNext} />
      </View>
    </View>
  </View>;
}

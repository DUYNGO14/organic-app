import { View, useWindowDimensions } from "react-native";
import { Checkbox, PrimaryBtn } from "@/components/common";

export function SellerRegistrationFooter({ step, busy, confirmed, setConfirmed, blocked, onPrevious, onNext, onExit, onHeight }: {
  step: number; busy: boolean; confirmed: boolean; setConfirmed: (value: boolean) => void;
  blocked: boolean; onPrevious: () => void; onNext: () => void; onExit: () => void;
  onHeight: (height: number) => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const review = step === 5;
  const stacked = review || width / fontScale < 400;
  return <View onLayout={e => onHeight(e.nativeEvent.layout.height)}
    className="gap-3 border-t border-border bg-surface px-4 py-3">
    {review ? <Checkbox checked={confirmed} onCheckedChange={value => { if (!busy) setConfirmed(value); }}
      label="Tôi xác nhận thông tin chính xác và đồng ý gửi hồ sơ." /> : null}
    <View className={stacked ? "gap-2" : "flex-row items-stretch gap-3"}>
      {!review && step > 1 ? <View className={stacked ? "" : "flex-1"}>
        <PrimaryBtn fullWidth title="Bước trước" disabled={busy} variant="secondary"
          labelClassName="text-center shrink" onPress={onPrevious} />
      </View> : null}
      <View className={stacked ? "" : "flex-1"}>
        <PrimaryBtn fullWidth title={review ? "Gửi hồ sơ" : step === 2 ? "Tiếp theo" : "Lưu và tiếp tục"}
          loading={busy} disabled={blocked} labelClassName="text-center shrink" onPress={onNext} />
      </View>
    </View>
    {review ? <PrimaryBtn fullWidth variant="ghost" title="Để sau, về Trung tâm người bán"
      labelClassName="text-center shrink" disabled={busy} onPress={onExit} /> : null}
  </View>;
}

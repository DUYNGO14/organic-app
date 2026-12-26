import { Text, View, useWindowDimensions } from 'react-native';
import { ArrowLeft, ArrowRight, Eye, Save, Send } from 'lucide-react-native';
import { ProductActionButton } from '@/features/seller/products/components/shared/ProductActionButton';
export function ProductWizardFooter({ step, busy, blocked, actions, uploadsBlocked = false, uploadCount = 0, pendingAction }: {
  step: number; busy: boolean; blocked: boolean; actions: { onPrevious: () => void; onNext: () => void; onSave: () => void; onSubmit: () => void; onPreview: () => void };
  uploadsBlocked?: boolean; uploadCount?: number; pendingAction?: 'save' | 'submit';
}) {
  const { width } = useWindowDimensions(), stacked = width < 320;
  const { onPrevious, onNext, onSave, onSubmit, onPreview } = actions;
  return <View className="gap-2 border-t border-border bg-surface px-4 pb-3 pt-2">
    {uploadsBlocked ? <Text accessibilityLiveRegion="polite" className="font-vietnam text-body-sm text-muted">{uploadCount ? `Còn ${uploadCount} tệp cần tải xong hoặc xử lý. ` : 'Đang chọn/kiểm tra tệp. '}Bạn vẫn có thể nhập và chuyển bước.</Text> : null}
    <View className="flex-row items-center"><View className="flex-1"><ProductActionButton label="Lưu nháp" icon={Save} compact tone="quiet" disabled={blocked || busy || uploadsBlocked} loading={pendingAction === 'save'} onPress={onSave} /></View>
      <View className="h-4 w-px bg-border" /><View className="flex-1"><ProductActionButton label="Xem trước" icon={Eye} compact tone="quiet" disabled={busy} onPress={onPreview} /></View></View>
    <View className={stacked ? 'gap-2' : 'flex-row gap-3'}>
      {step > 0 ? <View className={stacked ? '' : 'flex-1'}><ProductActionButton label="Quay lại" icon={ArrowLeft} disabled={busy} onPress={onPrevious} /></View> : null}
      <View className={stacked ? '' : 'flex-[1.6]'}><ProductActionButton label={step === 4 ? 'Gửi duyệt' : 'Tiếp tục'} icon={step === 4 ? Send : ArrowRight} tone="primary" loading={pendingAction === 'submit'} disabled={blocked || busy || (step === 4 && uploadsBlocked)} onPress={step === 4 ? onSubmit : onNext} /></View>
    </View>
  </View>;
}

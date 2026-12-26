import { useRef, useState } from 'react';
import { Keyboard, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppSheet, type AppSheetHandle } from '@/components/common/BottomSheet';
import { PrimaryBtn } from '@/components/common';
import type { ProductAxis } from '@/features/seller/products/schemas/product-draft.schema';
import { newVariantAxis, validateVariantDraft } from '@/features/seller/products/utils/product-variant-draft';
import { ProductVariantGroupEditor } from '@/features/seller/products/components/variants/ProductVariantGroupEditor';
import { ProductSheetScrollView } from '@/features/seller/products/components/shared/ProductSheetScrollView';
export function ProductVariantsSheet({ axes, maxAxes, maxSkus, onClose, onConfirm }: { axes: ProductAxis[]; maxAxes: number; maxSkus: number; onClose: () => void; onConfirm: (axes: ProductAxis[]) => void }) {
  const [draft, setDraft] = useState<ProductAxis[]>(() => axes.length ? axes.map(a => ({ ...a, options: a.options.map(o => ({ ...o })) })) : [newVariantAxis()]);
  const [error, setError] = useState(''), insets = useSafeAreaInsets();
  const sheet = useRef<AppSheetHandle>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  const count = draft.reduce((total, axis) => total * axis.options.length, 1);
  const confirm = () => {
    const problem = validateVariantDraft(draft, maxAxes, maxSkus);
    setError(problem ?? '');
    if (problem) return;
    Keyboard.dismiss();
    onConfirm(draft.map(a => ({ ...a, name: a.name.trim(), options: a.options.map(o => ({ ...o, label: o.label.trim() })) })));
  };
  return <AppSheet ref={sheet} onDismiss={onClose} snapPoints={['90%']} fullWindowOnIOS header={{ title: 'Thêm phân loại', subtitle: 'Tạo các lựa chọn để khách dễ đặt mua' }}>
      <View className="flex-1" style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
        <ProductSheetScrollView bottomOffset={footerHeight + 16} disableScrollOnKeyboardHide keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16 }}>
          <Text className="font-vietnam text-body-sm text-muted">Mỗi tổ hợp lựa chọn tạo một SKU. Sau khi xác nhận, nhập giá và tồn kho riêng cho từng SKU.</Text>
          {draft.map((axis, index) => <ProductVariantGroupEditor key={axis.id} axis={axis} index={index} onChange={next => { setDraft(current => current.map(a => a.id === next.id ? next : a)); setError(''); }} onRemove={draft.length > 1 ? () => setDraft(current => current.filter(a => a.id !== axis.id)) : undefined} />)}
          {draft.length < maxAxes ? <PrimaryBtn fullWidth title="+ Thêm nhóm phân loại" variant="secondary" className="rounded" labelClassName="text-label-md"
            onPress={() => setDraft(current => [...current, newVariantAxis()])} /> : null}
          {error ? <Text accessibilityRole="alert" className="font-vietnam text-body-md text-danger">{error}</Text> : null}
        </ProductSheetScrollView>
        <View onLayout={event => setFooterHeight(event.nativeEvent.layout.height)} className="gap-2 border-t border-border px-4 pt-3"><Text className="text-center font-vietnam text-body-sm text-muted">{draft.length}/{maxAxes} nhóm · {count}/{maxSkus} SKU</Text>
          <View className="flex-row gap-3"><View className="flex-1"><PrimaryBtn fullWidth title="Hủy" className="rounded" variant="secondary" onPress={() => sheet.current?.dismiss()} /></View><View className="flex-1"><PrimaryBtn fullWidth title="Xác nhận" className="rounded" onPress={confirm} /></View></View>
        </View>
      </View>
  </AppSheet>;
}

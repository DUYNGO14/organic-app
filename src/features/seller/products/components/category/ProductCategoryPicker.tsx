import { useState } from 'react';
import { Modal, Pressable, Text } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { useAppColors } from '@/hooks/use-app-colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFormContext, useWatch } from 'react-hook-form';
import { FieldFrame } from '@/components/common';
import { StackHeader } from '@/components/layout';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { ProductCategoryBrowser } from '@/features/seller/products/components/category/ProductCategoryBrowser';
import { useProductFieldError } from '@/features/seller/products/hooks/use-product-field-error';
export function ProductCategoryPicker() {
  const [open, setOpen] = useState(false);
  const { schema, disabled, requestConfirm } = useProductEditor();
  const error = useProductFieldError('categoryId');
  const colors = useAppColors();
  const { control, setValue } = useFormContext<ProductDraft>(), id = useWatch({ control, name: 'categoryId' });
  const choose = (categoryId: string) => {
    if (id === categoryId) { setOpen(false); return; }
    requestConfirm({ title: 'Đổi danh mục?', message: 'Thương hiệu sẽ được đặt lại. Những thuộc tính không tương thích sẽ được bỏ.',
      cancelLabel: 'Hủy', confirmLabel: 'Đổi danh mục', onConfirm: () => { setValue('categoryId', categoryId, { shouldDirty: true }); setValue('brand', null, { shouldDirty: true }); setOpen(false); } });
  };
  return <FieldFrame error={error}><Text className="font-vietnam text-label-md text-ink">Hạng mục <Text className="text-danger">*</Text></Text>
    <Pressable accessibilityRole="button" accessibilityLabel="Chọn danh mục sản phẩm" disabled={disabled} onPress={() => setOpen(true)} className={`min-h-12 flex-row items-center gap-2 rounded border bg-surface px-3 py-3 ${error ? 'border-danger' : 'border-border-strong'}`}>
      <Text numberOfLines={2} className="flex-1 font-vietnam text-body-md text-ink">{schema?.categoryPath.join(' - ') || 'Chọn danh mục'}</Text><ChevronDown size={18} color={colors.muted} />
    </Pressable>
    <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}><SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <StackHeader title="Chọn danh mục" onBack={() => setOpen(false)} />
      {open ? <ProductCategoryBrowser onSelect={choose} selectedId={id} /> : null}
    </SafeAreaView></Modal>
  </FieldFrame>;
}

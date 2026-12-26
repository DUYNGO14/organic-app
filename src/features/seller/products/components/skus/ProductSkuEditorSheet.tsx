import { useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppSheet, type AppSheetHandle } from '@/components/common/BottomSheet';
import { PrimaryBtn } from '@/components/common';
import { useFormContext, useWatch } from 'react-hook-form';
import { skuChoices, skuImageSelection } from '@/features/seller/products/utils/product-sku-display';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { ProductEditorSheetScope } from '@/features/seller/products/components/shared/ProductEditorSheetScope';
import { ProductSkuInputContext } from '@/features/seller/products/contexts/product-sku-input-context';
import { ProductSkuIdentity } from '@/features/seller/products/components/skus/ProductSkuIdentity';
import { ProductSkuFields } from '@/features/seller/products/components/skus/ProductSkuFields';
import { ProductSheetScrollView } from '@/features/seller/products/components/shared/ProductSheetScrollView';

export function ProductSkuEditorSheet({ index, onClose }: { index: number; onClose: () => void }) {
  const form = useFormContext<ProductDraft>(), editor = useProductEditor();
  const sku = useWatch({ control: form.control, name: `skus.${index}` });
  const axes = useWatch({ control: form.control, name: 'variantAxes' });
  const sheet = useRef<AppSheetHandle>(null), insets = useSafeAreaInsets();
  const [footerHeight, setFooterHeight] = useState(0);
  return <AppSheet ref={sheet} onDismiss={onClose} snapPoints={['90%']} fullWindowOnIOS header={{ title: 'Thông tin phân loại' }}>
    <ProductEditorSheetScope form={form} editor={editor}>
      <ProductSkuIdentity index={index} choices={skuChoices(axes, sku)} imageUri={skuImageSelection(editor.images, sku.imageId).uri} />
      <ProductSkuInputContext.Provider value>
        <ProductSheetScrollView bottomOffset={footerHeight + 16} disableScrollOnKeyboardHide keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16 }}>
          <ProductSkuFields index={index} />
        </ProductSheetScrollView>
      </ProductSkuInputContext.Provider>
      <View onLayout={event => setFooterHeight(event.nativeEvent.layout.height)} className="border-t border-border px-4 pt-3" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <PrimaryBtn fullWidth title="Xong" className="rounded" onPress={() => sheet.current?.dismiss()} />
      </View>
    </ProductEditorSheetScope>
  </AppSheet>;
}

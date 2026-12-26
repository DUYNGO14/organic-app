import { Check, ChevronRight } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Keyboard, Pressable, Text, View } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { useFormContext, useWatch } from 'react-hook-form';
import { AppSheet, type AppSheetHandle } from '@/components/common/BottomSheet';
import { useAppColors } from '@/hooks/use-app-colors';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import { skuChoices, skuImageSelection } from '@/features/seller/products/utils/product-sku-display';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { ProductThumbnail } from '@/features/seller/products/components/media/ProductThumbnail';
import { ProductSkuIdentity } from '@/features/seller/products/components/skus/ProductSkuIdentity';
import { ProductEditorSheetScope } from '@/features/seller/products/components/shared/ProductEditorSheetScope';
import { useProductFieldError } from '@/features/seller/products/hooks/use-product-field-error';

export function ProductSkuImageField({ index }: { index: number }) {
  const form = useFormContext<ProductDraft>(), { control, setValue } = form, imageId = useWatch({ control, name: `skus.${index}.imageId` });
  const sku = useWatch({ control, name: `skus.${index}` });
  const axes = useWatch({ control, name: 'variantAxes' });
  const editor = useProductEditor(), { images, disabled } = editor, colors = useAppColors();
  const [open, setOpen] = useState(false), sheet = useRef<AppSheetHandle>(null);
  const opening = useRef(false);
  const selected = skuImageSelection(images, imageId);
  const error = useProductFieldError(`skus.${index}.imageId`);
  const options = [{ id: undefined, uri: images[0]?.uri, label: 'Dùng ảnh chung' }, ...images.map((image, i) => ({ ...image, label: `Ảnh ${i + 1}${i === 0 ? ' · Ảnh bìa' : ''}` }))];
  const choose = (id?: string) => { setValue(`skus.${index}.imageId`, id, { shouldDirty: true }); sheet.current?.dismiss(); };
  const showImages = () => {
    if (disabled || opening.current) return;
    opening.current = true; Keyboard.dismiss(); setOpen(true);
  };
  const closeImages = () => { opening.current = false; setOpen(false); };
  return <View className="gap-2">
    <Text className="font-vietnam text-label-md text-ink">Ảnh phân loại</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={`Chọn ảnh phân loại. ${selected.label}`} disabled={disabled || open} onPress={showImages} className="flex-row items-center gap-3 rounded border border-border-strong bg-surface p-3">
      <ProductThumbnail uri={selected.uri} />
      <View className="min-w-0 flex-1 gap-1">
        <Text className="font-vietnam text-label-md text-ink">{selected.label}</Text>
        <Text className="font-vietnam text-body-sm text-muted">{images.length ? 'Chạm để xem và đổi ảnh' : 'Thêm ảnh ở bước Thông tin cơ bản'}</Text>
      </View>
      <ChevronRight size={20} color={colors.primary} />
    </Pressable>
    {error ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{error}</Text> : null}
    {open ? <AppSheet ref={sheet} onDismiss={closeImages} stackBehavior="push" snapPoints={['75%']} fullWindowOnIOS header={{ title: 'Ảnh phân loại', subtitle: 'Chọn từ ảnh sản phẩm đã tải lên, không cần tải lại' }}>
      <ProductEditorSheetScope form={form} editor={editor}>
        <ProductSkuIdentity index={index} choices={skuChoices(axes, sku)} imageUri={selected.uri} />
        <BottomSheetFlatList data={options} numColumns={2} keyExtractor={item => item.id ?? 'shared'} contentContainerStyle={{ padding: 10, paddingBottom: 32 }}
          renderItem={({ item }) => <ProductSkuImageOption uri={item.uri} label={item.label} selected={item.id === imageId} onPress={() => choose(item.id)} />} />
      </ProductEditorSheetScope>
    </AppSheet> : null}
  </View>;
}

function ProductSkuImageOption({ uri, label, selected, onPress }: { uri?: string; label: string; selected: boolean; onPress: () => void }) {
  const colors = useAppColors();
  return <View style={{ width: '50%', padding: 6 }}>
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress}
      className={`items-center gap-2 rounded-md border-2 px-2 py-3 ${selected ? 'border-primary bg-surface-container-low' : 'border-border bg-surface'}`}>
      <ProductThumbnail uri={uri} size={96} />
      <View className="flex-row items-center gap-1">{selected ? <Check size={16} color={colors.primary} /> : null}
        <Text className="shrink text-center font-vietnam text-label-md text-ink">{label}</Text>
      </View>
      {selected ? <Text className="font-vietnam text-body-sm text-primary">Đang chọn</Text> : null}
    </Pressable>
  </View>;
}

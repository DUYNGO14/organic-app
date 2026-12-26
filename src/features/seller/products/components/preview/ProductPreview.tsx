import { Modal, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFormContext } from 'react-hook-form';
import { IconButton, PrimaryBtn } from '@/components/common';
import { ArrowLeft } from 'lucide-react-native';
import { useAppColors } from '@/hooks/use-app-colors';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import { ProductPreviewContent } from '@/features/seller/products/components/preview/ProductPreviewContent';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';

export function ProductPreview({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const form = useFormContext<ProductDraft>();
  const { images, schema, product, uploads } = useProductEditor();
  const colors = useAppColors();
  if (!visible) return null;
  return <Modal visible transparent animationType="slide" onRequestClose={onClose}>
    <SafeAreaView className="flex-1 justify-end bg-photo-scrim/60" edges={['top']}>
      <View className="mt-3 flex-1 overflow-hidden rounded-t-[32px] bg-canvas">
        {uploads?.blocked ? <Text className="px-5 py-2 font-vietnam text-body-sm text-muted">Một số tệp chưa tải xong. Xem trước đang dùng các tệp đã tải thành công.</Text> : null}
        <View className="items-center bg-surface py-2">
          <View className="h-1 w-10 rounded-full bg-border-strong" />
        </View>
        <View className="flex-1">
          <ProductPreviewContent draft={form.getValues()} images={images} schema={schema} inventory={product?.inventory} />
          <View pointerEvents="box-none" className="absolute left-0 right-0 top-0 flex-row items-center justify-between px-4 pt-3">
            <View className="rounded-full bg-surface/95">
              <IconButton label="Quay lại chỉnh sửa" icon={<ArrowLeft size={22} color={colors.ink} />} onPress={onClose} />
            </View>
            <View className="rounded-full bg-surface/95 px-3 py-2">
              <Text className="font-vietnam text-label-md text-primary">Xem trước sản phẩm</Text>
            </View>
          </View>
        </View>
        <View className="rounded-t-xl border-t border-border bg-surface px-4 py-3">
          <PrimaryBtn fullWidth title="Quay lại chỉnh sửa" onPress={onClose} />
        </View>
        <SafeAreaView edges={['bottom']} className="bg-surface" />
      </View>
    </SafeAreaView>
  </Modal>;
}

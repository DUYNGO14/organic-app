import { Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useAppColors } from '@/hooks/use-app-colors';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import type { ProductAxis, ProductSku } from '@/features/seller/products/schemas/product-draft.schema';
import { skuChoices, skuDisplayName, skuImageSelection } from '@/features/seller/products/utils/product-sku-display';
import { ProductThumbnail } from '@/features/seller/products/components/media/ProductThumbnail';
import { ProductSkuPriceDisplay } from '@/features/seller/products/components/shared/ProductSkuPriceDisplay';
import { useProductFieldError } from '@/features/seller/products/hooks/use-product-field-error';

export function ProductSkuSummary({ sku, axes, index, onEdit }: { sku: ProductSku; axes: ProductAxis[]; index: number; onEdit: () => void }) {
  const { images, product, disabled } = useProductEditor(), colors = useAppColors();
  const image = skuImageSelection(images, sku.imageId), stock = product?.inventory.find(item => item.skuId === sku.id)?.onHand ?? sku.initialStock;
  const hasError = !!useProductFieldError(`skus.${index}`, undefined, true);
  return <Pressable accessibilityRole="button" accessibilityLabel={`Chỉnh sửa lựa chọn ${skuDisplayName(axes, sku)}`} disabled={disabled} onPress={onEdit}
    className={`gap-3 rounded-md border bg-surface p-3 ${hasError ? 'border-danger' : 'border-border'}`}>
    <View className="flex-row items-center gap-3"><ProductThumbnail uri={image.uri} />
      <View className="min-w-0 flex-1 gap-1"><Text className="font-vietnam text-label-md text-ink">{skuDisplayName(axes, sku)}</Text>
        {!sku.active ? <Text className="font-vietnam text-label-sm text-muted">Đã tắt</Text> : null}
        {skuChoices(axes, sku).map(choice => <Text key={choice.id} className="font-vietnam text-body-sm text-muted">{choice.name}: {choice.label}</Text>)}
      </View><ChevronRight size={20} color={colors.primary} /></View>
    <View className="flex-row flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
      <ProductSkuPriceDisplay sku={sku} />
      <Text className="font-vietnam text-body-sm text-muted">Tồn: {stock ?? 'Chưa nhập'}</Text>
      <Text className="font-vietnam text-label-md text-primary">{hasError ? 'Kiểm tra thông tin' : sku.price == null || stock == null ? 'Nhập thông tin' : 'Chỉnh sửa'}</Text>
    </View>
  </Pressable>;
}

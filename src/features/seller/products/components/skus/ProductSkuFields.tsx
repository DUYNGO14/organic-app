import { Text, View, useWindowDimensions } from 'react-native';
import { useFormContext, useWatch } from 'react-hook-form';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { ProductFormInput } from '@/features/seller/products/components/fields/ProductFormInput';
import { ProductSkuAdvanced } from '@/features/seller/products/components/skus/ProductSkuAdvanced';
import { ProductSkuImageField } from '@/features/seller/products/components/skus/ProductSkuImageField';
export function ProductSkuFields({ index }: { index: number }) {
  const { control } = useFormContext<ProductDraft>(), sku = useWatch({ control, name: `skus.${index}` });
  const { product } = useProductEditor();
  const { width, fontScale } = useWindowDimensions(), compact = width / fontScale >= 320;
  const stock = product?.inventory.find(i => i.skuId === sku.id);
  const salePrice = sku.price == null ? undefined : Math.max(1, Math.round(sku.price * (1 - (sku.discountPercent ?? 0) / 100)));
  return <View className="gap-4">
    <ProductFormInput name={`skus.${index}.price`} label="Giá bán lẻ *" numeric suffix="đ" />
    <View className={compact ? 'flex-row gap-3' : 'gap-3'}><View className="flex-1">{stock ? <View className="gap-2"><Text className="font-vietnam text-label-md text-ink">Hàng có sẵn</Text><Text className="min-h-12 rounded border border-border bg-surface p-3 font-vietnam text-body-md text-ink">{stock.onHand}</Text></View> : <ProductFormInput name={`skus.${index}.initialStock`} label="Hàng có sẵn *" numeric />}</View><View className="flex-1"><ProductFormInput name={`skus.${index}.discountPercent`} label="Giảm giá" numeric suffix="%" /></View></View>
    <ProductFormInput name={`skus.${index}.sellerSku`} label="SKU người bán" placeholder="Ví dụ: KALE-LD-500G" />
    <ProductSkuImageField index={index} />
    {salePrice != null ? <View className="rounded-md bg-primary-container p-3"><Text className="font-vietnam text-body-sm text-on-primary-container">Giá sau giảm ước tính: <Text className="font-vietnam text-label-md">{salePrice.toLocaleString('vi-VN')} đ</Text>.</Text></View> : null}
    <ProductSkuAdvanced index={index} />
  </View>;
}

import { Text, View } from 'react-native';
import type { ProductSku } from '@/features/seller/products/schemas/product-draft.schema';
import { previewSkuPrice } from '@/features/seller/products/utils/product-preview';

export function ProductSkuPriceDisplay({ sku }: { sku: ProductSku }) {
  const price = previewSkuPrice(sku), discount = sku.discountPercent ?? 0;
  return <View className="gap-1">
    <View className="flex-row flex-wrap items-center gap-2">
      <Text className={`font-vietnam text-body-sm text-muted ${discount > 0 && sku.price != null ? 'line-through' : ''}`}>
        Giá trước giảm: {sku.price == null ? 'Chưa nhập' : `${sku.price.toLocaleString('vi-VN')} đ`}
      </Text>
      <Text className="rounded bg-danger-container px-2 py-1 font-vietnam text-label-sm text-danger">Giảm {discount}%</Text>
    </View>
    <Text className="font-vietnam text-label-md text-primary">Giá sau giảm: {price == null ? 'Chưa nhập giá' : `${price.toLocaleString('vi-VN')} đ`}</Text>
  </View>;
}

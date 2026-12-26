import { Text, View } from 'react-native';
import type { skuChoices } from '@/features/seller/products/utils/product-sku-display';
import { ProductThumbnail } from '@/features/seller/products/components/media/ProductThumbnail';

type ProductSkuIdentityProps = {
  index: number;
  choices: ReturnType<typeof skuChoices>;
  imageUri?: string;
};

export function ProductSkuIdentity({ index, choices, imageUri }: ProductSkuIdentityProps) {
  return <View className="flex-row items-start gap-3 border-b border-border bg-surface-container-low px-4 py-3">
    <ProductThumbnail uri={imageUri} />
    <View className="min-w-0 flex-1 gap-1">
      <Text className="font-vietnam text-label-sm text-primary">ĐANG NHẬP PHÂN LOẠI {index + 1}</Text>
      {choices.map(choice => <View key={choice.id} className="gap-1">
        <Text className="font-vietnam text-body-sm text-muted">{choice.name}</Text>
        <Text className="font-vietnam text-label-md text-ink">{choice.label}</Text>
      </View>)}
    </View>
  </View>;
}

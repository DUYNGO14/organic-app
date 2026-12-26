import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import type { SellerProduct, SellerProductFormSchema } from '@/features/seller/products/schemas/seller-product.schema';
import { skuDisplayName } from '@/features/seller/products/utils/product-sku-display';
import { ProductSkuPriceDisplay } from '@/features/seller/products/components/shared/ProductSkuPriceDisplay';
import { ProductDescriptionDisplay } from '@/features/seller/products/components/shared/ProductDescriptionDisplay';
import { ProductGallery } from '@/features/seller/products/components/media/ProductGallery';
import { previewAttributeRows, previewSkuPrice } from '@/features/seller/products/utils/product-preview';

export type ProductPreviewContentProps = {
  draft: ProductDraft;
  images: { id: string; uri?: string }[];
  schema?: SellerProductFormSchema;
  inventory?: SellerProduct['inventory'];
};

export function ProductPreviewContent({ draft, images, schema, inventory }: ProductPreviewContentProps) {
  const [skuId, setSkuId] = useState(draft.skus.find(sku => sku.active)?.id ?? draft.skus[0]?.id);
  const selected = draft.skus.find(sku => sku.id === skuId), price = previewSkuPrice(selected);
  const [imageId, setImageId] = useState(selected?.imageId ?? images[0]?.id);
  const attributes = previewAttributeRows(draft, schema?.fields ?? []);
  const stock = inventory?.find(row => row.skuId === skuId)?.onHand ?? selected?.initialStock;
  const chooseSku = (id: string) => { setSkuId(id); setImageId(draft.skus.find(sku => sku.id === id)?.imageId ?? images[0]?.id); };
  return <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
    <ProductGallery images={images} selectedId={imageId} onSelect={setImageId} />
    <View className="-mt-8 overflow-hidden rounded-t-[32px] bg-surface pt-2">
      <View className="gap-3 border-b border-border px-5 py-5">
        {schema?.categoryPath.length ? <Text className="font-vietnam text-body-sm text-muted">{schema.categoryPath.join(' › ')}</Text> : null}
        <Text className="font-vietnam text-headline-sm text-ink">{draft.name.trim() || 'Sản phẩm chưa đặt tên'}</Text>
        <View className="flex-row flex-wrap items-center gap-2">
          <Text className="font-vietnam text-headline-sm text-primary">{price == null ? 'Chưa nhập giá' : `${price.toLocaleString('vi-VN')} đ`}</Text>
          {selected?.price != null && (selected.discountPercent ?? 0) > 0 ? <>
            <Text className="font-vietnam text-body-md text-muted line-through">{selected.price.toLocaleString('vi-VN')} đ</Text>
            <Text className="rounded bg-danger-container px-2 py-1 font-vietnam text-label-sm text-danger">-{selected.discountPercent}%</Text>
          </> : null}
        </View>
        <Text className="font-vietnam text-body-sm text-muted">{stock == null ? 'Chưa nhập số lượng có sẵn' : `Có sẵn: ${stock.toLocaleString('vi-VN')}`}{selected && !selected.active ? ' · Lựa chọn đã tắt' : ''}</Text>
        {draft.brand?.label ? <Text className="font-vietnam text-body-md text-ink">Thương hiệu: {draft.brand.label}</Text> : null}
        {draft.origin?.label ? <Text className="font-vietnam text-body-md text-ink">Xuất xứ: {draft.origin.label}</Text> : null}
      </View>
      <View className="gap-3 border-b border-border px-5 py-5">
        <Text className="font-vietnam text-title-md text-ink">Mô tả sản phẩm</Text>
        <ProductDescriptionDisplay html={draft.description} />
      </View>
      {draft.variantAxes.length > 0 ? <ProductPreviewVariants draft={draft} selectedId={skuId} onSelect={chooseSku} /> : null}
      {attributes.length ? <View className="gap-3 border-b border-border px-5 py-5">
        <Text className="font-vietnam text-title-md text-ink">Thông tin sản phẩm</Text>
        {attributes.map(row => <View key={row.id} className="gap-1 border-b border-border pb-2">
          <Text className="font-vietnam text-body-sm text-muted">{row.label}</Text>
          <Text className="font-vietnam text-body-md text-ink">{row.value}</Text>
        </View>)}
      </View> : null}
      <View className="px-5 py-4">
        <Text className="font-vietnam text-body-sm text-muted">Bản xem trước từ nội dung đang nhập. Sản phẩm chưa được công khai.</Text>
      </View>
    </View>
  </ScrollView>;
}

function ProductPreviewVariants({ draft, selectedId, onSelect }: { draft: ProductDraft; selectedId?: string; onSelect: (id: string) => void }) {
  return <View className="gap-3 border-b border-border px-5 py-5">
    <Text className="font-vietnam text-title-md text-ink">Chọn phân loại</Text>
    {draft.skus.map(sku => {
      const selected = selectedId === sku.id;
      return <Pressable key={sku.id} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => onSelect(sku.id)} className={`gap-1 rounded border p-3 ${selected ? 'border-primary bg-surface-container-low' : 'border-border bg-surface'}`}>
        <Text className={`font-vietnam text-label-md ${selected ? 'text-primary' : 'text-ink'}`}>{skuDisplayName(draft.variantAxes, sku)}</Text>
        <ProductSkuPriceDisplay sku={sku} />
        {!sku.active ? <Text className="font-vietnam text-body-sm text-muted">Đã tắt</Text> : null}
      </Pressable>;
    })}
  </View>;
}

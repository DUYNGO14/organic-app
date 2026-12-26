import { Text, View } from 'react-native';
import type { SellerProduct } from '@/features/seller/products/schemas/seller-product.schema';
import { previewSkuPrice } from '@/features/seller/products/utils/product-preview';
import { skuChoices } from '@/features/seller/products/utils/product-sku-display';
import { ProductDescriptionDisplay } from '@/features/seller/products/components/shared/ProductDescriptionDisplay';
import { ProductSkuPriceDisplay } from '@/features/seller/products/components/shared/ProductSkuPriceDisplay';

const moderation = { DRAFT: 'Bản nháp', PENDING: 'Chờ duyệt', APPROVED: 'Đã duyệt', REJECTED: 'Cần chỉnh sửa' };
const sale = { INACTIVE: 'Chưa mở bán', ACTIVE: 'Đang bán', PAUSED: 'Tạm ngưng bán', SUSPENDED: 'Đình chỉ bán' };

export function SellerProductDetailContent({ product }: { product: SellerProduct }) {
  const revision = product.workingRevision;
  const prices = revision.skus.map(previewSkuPrice).filter((value): value is number => value != null);
  const min = Math.min(...prices), max = Math.max(...prices);
  const price = !prices.length ? 'Chưa nhập giá' : `${min.toLocaleString('vi-VN')} đ${max > min ? ` – ${max.toLocaleString('vi-VN')} đ` : ''}`;
  return <View>
    <View className="gap-3 border-b border-border px-5 py-5">
      <View className="flex-row flex-wrap gap-2"><Text className="rounded bg-primary-container px-2 py-1 font-vietnam text-label-sm text-on-primary-container">{moderation[product.moderationStatus]}</Text>
        <Text className="rounded bg-surface-container px-2 py-1 font-vietnam text-label-sm text-muted">{sale[product.saleStatus]}</Text></View>
      <Text className="font-vietnam text-headline-sm text-ink">{revision.name || 'Sản phẩm chưa đặt tên'}</Text>
      <Text className="font-vietnam text-body-sm text-muted">{revision.schemaSnapshot?.categoryPath.join(' › ') || revision.schemaSnapshot?.categoryName || 'Chưa có danh mục'}</Text>
      <Text className="font-vietnam text-headline-sm text-primary">{price}</Text>
      <Text className="font-vietnam text-body-sm text-muted">{revision.skus.length} phân loại · {revision.mediaIds.length} ảnh</Text>
      {revision.brand?.label ? <Text className="font-vietnam text-body-md text-ink">Thương hiệu: {revision.brand.label}</Text> : null}
      {revision.origin?.label ? <Text className="font-vietnam text-body-md text-ink">Xuất xứ: {revision.origin.label}</Text> : null}
    </View>
    <View className="gap-3 border-b border-border px-5 py-5"><Text className="font-vietnam text-title-md text-ink">Mô tả sản phẩm</Text><ProductDescriptionDisplay html={revision.description} /></View>
    <View className="gap-3 px-5 py-5"><Text className="font-vietnam text-title-md text-ink">Thông tin từng phân loại</Text>
      {revision.skus.map((sku, index) => {
        const stock = product.inventory.find(row => row.skuId === sku.id)?.onHand ?? sku.initialStock;
        return <View key={sku.id} className="gap-2 rounded-md border border-border bg-surface-container-low p-3">
          <Text className="font-vietnam text-label-lg text-ink">PHÂN LOẠI {index + 1}</Text>
          {!sku.active ? <Text className="font-vietnam text-label-sm text-muted">Đã tắt</Text> : null}
          {skuChoices(revision.variantAxes, sku).map(choice => <Text key={choice.id} className="font-vietnam text-body-sm text-muted">{choice.name}: {choice.label}</Text>)}
          <ProductSkuPriceDisplay sku={sku} />
          <Text className="font-vietnam text-body-sm text-muted">Tồn kho: {stock ?? 'Chưa nhập'}{sku.sellerSku ? ` · SKU: ${sku.sellerSku}` : ''}</Text>
        </View>;
      })}
    </View>
  </View>;
}

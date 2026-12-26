import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Eye, Pencil } from 'lucide-react-native';
import { PrimaryBtn } from '@/components/common';
import { resolveMediaUrl } from "@/features/media";
import { useAppColors } from '@/hooks/use-app-colors';
import type { SellerProductRow } from '@/features/seller/products/schemas/seller-product.schema';
import { sellerProductBadge, sellerProductPrice } from '@/features/seller/products/utils/product-list';
import { ProductThumbnail } from '@/features/seller/products/components/media/ProductThumbnail';

export const SellerProductListCard = memo(function SellerProductListCard({ product }: { product: SellerProductRow }) {
  const colors = useAppColors(), badge = sellerProductBadge(product);
  const detail = () => router.push({ pathname: '/seller-product-detail', params: { productId: product.id } });
  const edit = () => router.push({ pathname: '/seller-product-edit', params: { productId: product.id, categoryId: product.categoryId } });
  return <View className="mb-3 gap-3 rounded-lg border border-card-border bg-surface p-3">
    <Pressable accessibilityRole="button" accessibilityLabel={`Xem ${product.name}`} onPress={detail} className="flex-row items-start gap-3">
      <ProductThumbnail uri={resolveMediaUrl(product.coverPath)} size={80} />
      <View className="min-w-0 flex-1 gap-1">
        <Text numberOfLines={2} maxFontSizeMultiplier={1.2} className="font-vietnam text-label-lg text-ink">{product.name}</Text>
        <Text numberOfLines={1} className="font-vietnam text-body-sm text-muted">{product.categoryPath.join(' › ') || 'Chưa chọn danh mục'}</Text>
        <Text className="font-vietnam text-label-lg text-primary">{sellerProductPrice(product)}</Text>
      </View>
    </Pressable>
    <View className="flex-row flex-wrap items-center justify-between gap-2">
      <Text className="font-vietnam text-body-sm text-muted">Tồn kho: <Text className="font-vietnam text-label-md text-ink">{product.availableStock.toLocaleString('vi-VN')}</Text></Text>
      <Text className={`overflow-hidden rounded px-2 py-1 font-vietnam text-label-sm ${badge.className}`}>{badge.label}</Text>
    </View>
    <View className="flex-row gap-2 border-t border-border pt-2">
      <View className="min-w-0 flex-1"><PrimaryBtn fullWidth title="Chỉnh sửa" variant="ghost" className="rounded px-2" labelClassName="text-label-md" disabled={product.moderationStatus === 'PENDING'} leadingIcon={<Pencil size={16} color={colors.primary} />} onPress={edit} /></View>
      <View className="min-w-0 flex-1"><PrimaryBtn fullWidth title="Chi tiết" variant="secondary" className="rounded border-border px-2" labelClassName="text-label-md" leadingIcon={<Eye size={16} color={colors.primary} />} onPress={detail} /></View>
    </View>
  </View>;
});

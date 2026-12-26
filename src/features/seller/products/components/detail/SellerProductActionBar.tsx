import { View } from 'react-native';
import { Pencil, Pause, Play, Send } from 'lucide-react-native';
import { router } from 'expo-router';
import type { SellerProduct } from '@/features/seller/products/schemas/seller-product.schema';
import { ProductActionButton } from '@/features/seller/products/components/shared/ProductActionButton';

export function SellerProductActionBar({ product, active, busy, onSale }: {
  product: SellerProduct; active: boolean; busy: boolean; onSale: (action: 'pause' | 'resume') => void;
}) {
  const edit = () => router.push({ pathname: '/seller-product-edit', params: { productId: product.id, categoryId: product.workingRevision.categoryId } });
  const draft = product.moderationStatus === 'DRAFT' || product.moderationStatus === 'REJECTED';
  const canEdit = product.moderationStatus !== 'PENDING';
  const canSale = !!product.publishedRevision && product.saleStatus !== 'SUSPENDED';
  if (!canEdit && !canSale) return null;
  return <View className="flex-row gap-3 border-t border-border bg-surface px-4 py-3">
    {canEdit ? <View className="min-w-0 flex-1"><ProductActionButton label="Chỉnh sửa" icon={Pencil} tone={draft || canSale ? 'secondary' : 'primary'} disabled={!active || busy} onPress={edit} /></View> : null}
    {draft ? <View className="min-w-0 flex-[1.4]"><ProductActionButton label="Kiểm tra & gửi" icon={Send} tone="primary" disabled={!active || busy} onPress={edit} /></View>
      : canSale ? <View className="min-w-0 flex-[1.4]"><ProductActionButton label={product.saleStatus === 'ACTIVE' ? 'Tạm ngưng bán' : 'Mở bán lại'} icon={product.saleStatus === 'ACTIVE' ? Pause : Play} tone="primary" disabled={!active || busy} onPress={() => onSale(product.saleStatus === 'ACTIVE' ? 'pause' : 'resume')} /></View> : null}
  </View>;
}

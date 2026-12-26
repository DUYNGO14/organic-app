import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryBtn } from '@/components/common';
import { StackHeader } from '@/components/layout';
import { useSellerStatus } from '@/features/seller/shared/hooks/use-seller-status';
import { useSellerProduct, useSellerProductConfig } from '@/features/seller/products/hooks/use-seller-products';
import { ProductEditorForm } from '@/features/seller/products/components/editor/ProductEditorForm';
import { getErrorMessage } from '@/lib/api-error';

export default function SellerProductEditScreen() {
  const params = useLocalSearchParams<{ categoryId?: string; productId?: string }>();
  const productId = Array.isArray(params.productId) ? params.productId[0] : params.productId;
  const categoryId = Array.isArray(params.categoryId) ? params.categoryId[0] : params.categoryId;
  const product = useSellerProduct(productId), config = useSellerProductConfig(), seller = useSellerStatus();
  const loading = config.isPending || seller.isPending || (!!productId && product.isPending);
  const error = config.error || seller.error || product.error;
  return <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
    <StackHeader title={productId ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm'} />
    {loading ? <View className="flex-1 items-center justify-center"><Text className="font-vietnam text-body-md text-muted">Đang tải dữ liệu sản phẩm…</Text></View>
      : error || !config.data || (!!productId && !product.data) ? <View className="flex-1 items-center justify-center gap-3 p-6">
        <Text accessibilityRole="alert" className="font-vietnam text-body-md text-danger">{getErrorMessage(error, 'Không thể tải dữ liệu sản phẩm.')}</Text>
        <PrimaryBtn title="Thử lại" onPress={() => { void config.refetch(); void seller.refetch(); if (productId) void product.refetch(); }} />
      </View> : <ProductEditorForm key={productId ?? 'new'} product={product.data} categoryId={productId ? product.data?.workingRevision.categoryId : categoryId} config={config.data} active={seller.data?.seller?.status === 'ACTIVE'} />}
  </SafeAreaView>;
}

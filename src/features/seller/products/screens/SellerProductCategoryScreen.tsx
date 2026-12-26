import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackHeader } from '@/components/layout';
import { ProductCategoryBrowser } from '@/features/seller/products/components/category/ProductCategoryBrowser';

export default function SellerProductCategoryScreen() {
  return <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
    <StackHeader title="Chọn danh mục" />
    <ProductCategoryBrowser onSelect={categoryId => router.push({ pathname: '/seller-product-edit', params: { categoryId } })} />
  </SafeAreaView>;
}

import { ActivityIndicator, Pressable, RefreshControl, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { PrimaryBtn } from '@/components/common';
import { StackHeader } from '@/components/layout';
import { useAppColors } from '@/hooks/use-app-colors';
import { localizeContent } from '@/localization/content';
import { useSellerProductList } from '@/features/seller/products/hooks/use-seller-product-list';
import { SellerProductListCard } from '@/features/seller/products/components/list/SellerProductListCard';
import { SellerProductListEmpty } from '@/features/seller/products/components/list/SellerProductListEmpty';
import { SellerProductListFilters } from '@/features/seller/products/components/list/SellerProductListFilters';

export default function SellerProductsScreen() {
  useTranslation();
  const colors = useAppColors(), list = useSellerProductList(), query = list.query;
  const create = () => router.push('/seller-product-category');
  return <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
    <StackHeader title={localizeContent('uiText.sellerProducts', 'Sản phẩm của shop')}
      rightAction={<Pressable accessibilityRole="button" accessibilityLabel="Thêm sản phẩm" onPress={create} className="h-11 w-11 items-center justify-center rounded-full bg-primary"><Plus size={21} color={colors.onPrimary} /></Pressable>} />
    <SellerProductListFilters search={list.search} onSearch={list.setSearch} filter={list.filter} onFilter={list.setFilter} />
    <FlashList
      key={list.listKey}
      data={list.products}
      keyExtractor={item => item.id}
      contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      alwaysBounceVertical
      refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={() => void list.refresh()} tintColor={colors.primary} colors={[colors.primary]} />}
      onEndReached={list.loadMore}
      onEndReachedThreshold={0.35}
      renderItem={({ item }) => <SellerProductListCard product={item} />}
      ListHeaderComponent={<View className="mb-3 gap-2">
        {query.data ? <Text className="font-vietnam text-body-sm text-muted">{list.total.toLocaleString('vi-VN')} sản phẩm · Kéo xuống để làm mới</Text> : null}
        {query.isRefetchError ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">Chưa thể làm mới. Danh sách đang hiển thị dữ liệu trước đó.</Text> : null}
      </View>}
      ListEmptyComponent={<SellerProductListEmpty loading={query.isPending} error={query.isError} filtered={Boolean(list.search || list.filter)} onRetry={() => void list.refresh()} />}
      ListFooterComponent={<View className="items-center gap-2 py-3">
        {query.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : null}
        {query.isFetchNextPageError ? <><Text className="font-vietnam text-body-sm text-danger">Không tải được trang tiếp theo.</Text><PrimaryBtn title="Thử tải thêm" variant="ghost" disabled={query.isFetching} onPress={() => void query.fetchNextPage()} /></> : null}
        {list.products.length > 0 && !query.hasNextPage && !query.isFetching ? <Text className="font-vietnam text-body-sm text-muted">Đã hiển thị hết sản phẩm</Text> : null}
      </View>}
    />
    <View className="border-t border-border bg-surface px-4 py-3"><PrimaryBtn fullWidth title="Thêm sản phẩm" leadingIcon={<Plus size={18} color={colors.onPrimary} />} onPress={create} /></View>
  </SafeAreaView>;
}

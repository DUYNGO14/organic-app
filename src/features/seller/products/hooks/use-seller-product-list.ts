import { useMemo, useRef, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import { useDebounce } from '@/hooks/use-debounce';
import { sellerProductsApi } from '../api/seller-products.api';
import { sellerProductListOptions } from './seller-product-list.options';
import { uniqueSellerProducts } from '../utils/product-list';

export function useSellerProductList() {
  const userId = useAuthStore(state => state.session?.userId) ?? '';
  const [filter, setFilter] = useState(''), [search, setSearch] = useState('');
  const searchTerm = useDebounce(search.trim(), 300);
  const query = useInfiniteQuery(sellerProductListOptions(userId, {
    limit: 30, moderationStatus: filter || undefined, search: searchTerm || undefined,
  }, sellerProductsApi.list));
  const [refreshing, setRefreshing] = useState(false), refreshLock = useRef(false);
  const products = useMemo(() => uniqueSellerProducts(query.data?.pages ?? []), [query.data?.pages]);
  const refresh = async () => {
    if (!userId || refreshLock.current) return;
    refreshLock.current = true; setRefreshing(true);
    try { await query.refetch(); } finally { refreshLock.current = false; setRefreshing(false); }
  };
  const loadMore = () => {
    if (query.hasNextPage && !query.isFetching && !query.isPaused && !query.isFetchNextPageError && !refreshLock.current) void query.fetchNextPage();
  };
  return { query, products, total: query.data?.pages[0]?.total ?? 0, listKey: JSON.stringify([userId, filter, searchTerm]), filter, setFilter, search, setSearch, refreshing, refresh, loadMore };
}

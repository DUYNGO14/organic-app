import { infiniteQueryOptions } from '@tanstack/react-query';
import type { ProductListParams, sellerProductsApi } from '@/features/seller/products/api/seller-products.api';
import { sellerProductKeys } from '@/features/seller/shared/query-keys/seller-products.keys';

export function sellerProductListOptions(userId: string, params: ProductListParams, load: typeof sellerProductsApi.list) {
  return infiniteQueryOptions({
    queryKey: sellerProductKeys.infiniteList(userId, params),
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => load({ ...params, page: pageParam }, signal),
    getNextPageParam: page => page.limit > 0 && page.page * page.limit < page.total ? page.page + 1 : undefined,
    enabled: Boolean(userId),
  });
}

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import { useDebounce } from '@/hooks/use-debounce';
import { sellerProductsApi } from '../api/seller-products.api';
import { sellerProductKeys } from './seller-products.keys';
export function useProductLookups(type: 'brand' | 'origin', categoryId: string | undefined, text: string) {
  const userId = useAuthStore(s => s.session?.userId) ?? '', q = useDebounce(text, 350);
  return useQuery({ queryKey: sellerProductKeys.lookups(userId, type, categoryId ?? '', q),
    queryFn: ({ signal }) => sellerProductsApi.lookups(type, { categoryId, q }, signal), enabled: !!userId && !!categoryId, staleTime: 60000 });
}

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import { sellerProductKeys } from './seller-products.keys';
import { getProductLogistics } from '../api/product-logistics.api';
export function useProductLogistics() {
  const userId = useAuthStore(s => s.session?.userId) ?? '';
  return useQuery({ queryKey: sellerProductKeys.shipping(userId), queryFn: ({ signal }) => getProductLogistics(signal), enabled: !!userId });
}

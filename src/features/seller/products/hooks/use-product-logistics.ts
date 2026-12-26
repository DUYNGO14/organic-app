import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from "@/features/auth/public";
import { sellerProductKeys } from '@/features/seller/shared/query-keys/seller-products.keys';
import { getProductLogistics } from '@/features/seller/products/api/product-logistics.api';
export function useProductLogistics() {
  const userId = useAuthStore(s => s.session?.userId) ?? '';
  return useQuery({ queryKey: sellerProductKeys.shipping(userId), queryFn: ({ signal }) => getProductLogistics(signal), enabled: !!userId });
}

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from "@/features/auth/public";
import { useDebounce } from '@/hooks/use-debounce';
import { useSellerStatus } from '@/features/seller/shared/hooks/use-seller-status';
import { sellerLogisticsApi } from '@/features/seller/logistics/api/seller-logistics.api';
import { logisticsKeys } from '@/features/seller/logistics/hooks/logistics.keys';
import { shouldRetryLogistics } from '@/features/seller/logistics/utils/logistics-errors';

export function useLogisticsAccess() {
  const userId = useAuthStore(state => state.session?.userId) ?? '';
  const status = useSellerStatus();
  return { userId, active: !!userId && status.data?.seller?.status === 'ACTIVE', status };
}
export function useWarehouses() {
  const { userId, active } = useLogisticsAccess();
  return useQuery({ queryKey: logisticsKeys.warehouses(userId), queryFn: ({ signal }) => sellerLogisticsApi.warehouses(signal), enabled: active, retry: shouldRetryLogistics });
}
export function useWarehouse(id?: string) {
  const { userId, active } = useLogisticsAccess();
  return useQuery({ queryKey: logisticsKeys.warehouse(userId, id ?? ''), queryFn: ({ signal }) => sellerLogisticsApi.warehouse(id!, signal), enabled: active && !!id, retry: false });
}
export function useWarehouseAddresses() {
  const { userId, active } = useLogisticsAccess();
  return useQuery({ queryKey: logisticsKeys.addresses(userId), queryFn: ({ signal }) => sellerLogisticsApi.addresses(signal), enabled: active, staleTime: 30 * 60 * 1000, retry: shouldRetryLogistics });
}
export function useWarehouseAddressSearch(search: string) {
  const { userId, active } = useLogisticsAccess();
  const q = useDebounce(search.trim(), 400);
  const query = useQuery({ queryKey: logisticsKeys.addressSearch(userId, q), queryFn: ({ signal }) => sellerLogisticsApi.addressSearch(q, signal), enabled: active && q.length >= 3 && q.length <= 200, retry: false });
  return { ...query, settled: q === search.trim(), eligible: search.trim().length >= 3 && search.trim().length <= 200 };
}
export function useWarehouseShipping() {
  const { userId, active } = useLogisticsAccess();
  const config = useQuery({ queryKey: logisticsKeys.config(userId), queryFn: ({ signal }) => sellerLogisticsApi.config(signal), enabled: active, retry: shouldRetryLogistics });
  const templates = useQuery({ queryKey: logisticsKeys.templates(userId), queryFn: ({ signal }) => sellerLogisticsApi.templates(signal), enabled: active, retry: shouldRetryLogistics });
  return { config, templates };
}

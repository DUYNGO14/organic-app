import { useLocalSearchParams } from 'expo-router';
import { LogisticsPage } from '@/features/seller/logistics/components/LogisticsPage';
import { WarehouseEditor } from '@/features/seller/logistics/components/WarehouseEditor';
import { useLogisticsAccess, useWarehouse, useWarehouseAddresses } from '@/features/seller/logistics/hooks/use-logistics';
import { logisticsErrorCode } from '@/features/seller/logistics/utils/logistics-errors';

export default function SellerWarehouseEditScreen() {
  const params = useLocalSearchParams<{ warehouseId?: string }>();
  const id = Array.isArray(params.warehouseId) ? params.warehouseId[0] : params.warehouseId;
  const query = useWarehouse(id), addresses = useWarehouseAddresses();
  const { userId } = useLogisticsAccess();
  const reload = () => { void addresses.refetch(); if (id) void query.refetch(); };
  if (!addresses.data || (id && !query.data) || logisticsErrorCode(query.error) === 'WAREHOUSE_NOT_FOUND') return <LogisticsPage title={id ? 'Chỉnh sửa kho' : 'Thêm kho mới'} loading={addresses.isPending || (!!id && query.isPending)} error={addresses.error ?? query.error} onRetry={reload} />;
  return <WarehouseEditor key={`${userId}:${id ?? 'new'}`} warehouse={query.data} catalog={addresses.data} />;
}

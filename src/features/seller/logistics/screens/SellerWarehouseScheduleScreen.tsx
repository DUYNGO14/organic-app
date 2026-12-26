import { useLocalSearchParams } from 'expo-router';
import { LogisticsPage } from '@/features/seller/logistics/components/LogisticsPage';
import { WarehouseScheduleEditor } from '@/features/seller/logistics/components/WarehouseScheduleEditor';
import { useLogisticsAccess, useWarehouse } from '@/features/seller/logistics/hooks/use-logistics';
import { logisticsErrorCode } from '@/features/seller/logistics/utils/logistics-errors';

export default function SellerWarehouseScheduleScreen() {
  const params = useLocalSearchParams<{ warehouseId: string }>();
  const id = Array.isArray(params.warehouseId) ? params.warehouseId[0] : params.warehouseId;
  const query = useWarehouse(id);
  const { userId } = useLogisticsAccess();
  if (!query.data || logisticsErrorCode(query.error) === 'WAREHOUSE_NOT_FOUND') return <LogisticsPage title="Giờ hoạt động" loading={query.isPending} error={query.error ?? (!id ? new Error('Không tìm thấy kho.') : undefined)} onRetry={() => void query.refetch()} />;
  return <WarehouseScheduleEditor key={`${userId}:${query.data.id}`} warehouse={query.data} />;
}

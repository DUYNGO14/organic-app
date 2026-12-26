import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { LogisticsPage } from '@/features/seller/logistics/components/LogisticsPage';
import { WarehouseShippingPanel } from '@/features/seller/logistics/components/WarehouseShippingPanel';
import { useLogisticsAccess, useWarehouse, useWarehouseShipping } from '@/features/seller/logistics/hooks/use-logistics';
import { logisticsErrorCode } from '@/features/seller/logistics/utils/logistics-errors';

export default function SellerWarehouseShippingScreen() {
  const params = useLocalSearchParams<{ warehouseId: string }>();
  const id = Array.isArray(params.warehouseId) ? params.warehouseId[0] : params.warehouseId;
  const query = useWarehouse(id), { config, templates } = useWarehouseShipping();
  const { userId } = useLogisticsAccess();
  const reload = () => { void query.refetch(); void config.refetch(); void templates.refetch(); };
  const error = query.error ?? config.error ?? templates.error ?? (!id ? new Error('Không tìm thấy kho.') : undefined);
  if (!query.data || !config.data || !templates.data || logisticsErrorCode(query.error) === 'WAREHOUSE_NOT_FOUND') return <LogisticsPage title="Vận chuyển" loading={query.isPending || config.isPending || templates.isPending} error={error} onRetry={reload} />;
  return <LogisticsPage title="Vận chuyển">
    {error ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">Chưa thể tải thông tin mới nhất. Hãy tải lại cấu hình trước khi thay đổi.</Text> : null}
    <WarehouseShippingPanel key={`${userId}:${id}`} warehouse={query.data} config={config.data} template={templates.data.find(row => row.warehouseId === id)} refresh={reload} />
  </LogisticsPage>;
}

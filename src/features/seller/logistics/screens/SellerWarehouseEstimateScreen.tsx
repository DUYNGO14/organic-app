import { useLocalSearchParams } from 'expo-router';
import { LogisticsPage } from '../components/LogisticsPage';
import { ShippingEstimateForm } from '../components/ShippingEstimateForm';
import { useLogisticsAccess, useWarehouse } from '../hooks/use-logistics';
import { isWarehouseAvailable } from '../utils/logistics-display';

export default function SellerWarehouseEstimateScreen() {
  const params = useLocalSearchParams<{ warehouseId: string }>();
  const id = Array.isArray(params.warehouseId) ? params.warehouseId[0] : params.warehouseId;
  const query = useWarehouse(id);
  const { userId } = useLogisticsAccess();
  const error = query.error ?? (!id ? new Error('Không tìm thấy kho.') : query.data && !isWarehouseAvailable(query.data) ? new Error('Kho cần hoạt động và không bị đình chỉ để ước tính phí.') : undefined);
  return <LogisticsPage title="Phí vận chuyển dự kiến" loading={query.isPending} error={error} onRetry={() => void query.refetch()}>
    {query.data ? <ShippingEstimateForm key={`${userId}:${query.data.id}`} warehouse={query.data} /> : null}
  </LogisticsPage>;
}

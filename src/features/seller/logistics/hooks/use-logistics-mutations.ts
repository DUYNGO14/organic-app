import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { logisticsErrorCode } from '@/features/seller/logistics/utils/logistics-errors';
import { sellerProductKeys } from '@/features/seller/shared/query-keys/seller-products.keys';
import { sellerStatusKeys } from '@/features/seller/shared/query-keys/seller-status.keys';
import { sellerLogisticsApi } from '@/features/seller/logistics/api/seller-logistics.api';
import type { Warehouse, WarehousePurpose } from '@/features/seller/logistics/schemas/warehouse.schema';
import type { EstimateForm, FulfillmentForm, WarehouseForm } from '@/features/seller/logistics/schemas/logistics-form.schema';
import type { ShippingChange, ShippingTemplate } from '@/features/seller/logistics/schemas/shipping.schema';
import { logisticsKeys } from '@/features/seller/logistics/hooks/logistics.keys';
import { useLogisticsAccess } from '@/features/seller/logistics/hooks/use-logistics';

export function useWarehouseMutation() {
  const client = useQueryClient(), { userId, active } = useLogisticsAccess();
  return useMutation({
    retry: false, meta: { silent: true },
    mutationFn: async (action: WarehouseMutation) => {
      if (!active) throw new Error('Shop chưa hoạt động. Không thể thay đổi kho.');
      switch (action.kind) {
        case 'save': return sellerLogisticsApi.save(action.form, action.original);
        case 'stop': return sellerLogisticsApi.stop(action.id);
        case 'restore': return sellerLogisticsApi.restore(action.id);
        case 'default': return sellerLogisticsApi.setDefault(action.id, action.purpose);
        case 'schedule': return sellerLogisticsApi.fulfillment(action.id, action.form);
      }
    },
    onSuccess: row => invalidateWarehouseQueries(client, userId, row),
    onError: error => handleMutationError(client, userId, error),
  });
}
async function invalidateWarehouseQueries(client: QueryClient, userId: string, row: Warehouse | string) {
  if (typeof row !== 'string') client.setQueryData(logisticsKeys.warehouse(userId, row.id), row);
  await Promise.all([
    client.invalidateQueries({ queryKey: logisticsKeys.warehouses(userId) }),
    client.invalidateQueries({ queryKey: logisticsKeys.details(userId) }),
    client.invalidateQueries({ queryKey: logisticsKeys.templates(userId) }),
    client.invalidateQueries({ queryKey: logisticsKeys.searches(userId) }),
    client.invalidateQueries({ queryKey: sellerProductKeys.all(userId) }),
  ]);
}
async function handleMutationError(client: QueryClient, userId: string, error: unknown) {
  const code = logisticsErrorCode(error);
  if (code === 'INVALID_WAREHOUSE_ADDRESS') await client.invalidateQueries({ queryKey: logisticsKeys.addresses(userId) });
  if (code === 'WAREHOUSE_NOT_FOUND') await client.invalidateQueries({ queryKey: logisticsKeys.warehouses(userId) });
  if (code === 'SELLER_NOT_ACTIVE' || code === 'FORBIDDEN') await client.invalidateQueries({ queryKey: sellerStatusKeys.detail(userId) });
  if (code === 'SHIPPING_POLICY_UNAVAILABLE' || code === 'SHIPPING_POLICY_VERSION_CONFLICT') {
    await Promise.all([client.invalidateQueries({ queryKey: logisticsKeys.config(userId) }), client.invalidateQueries({ queryKey: logisticsKeys.templates(userId) })]);
  }
}
type WarehouseMutation =
  | { kind: 'save'; form: WarehouseForm; original?: Warehouse }
  | { kind: 'stop' | 'restore'; id: string }
  | { kind: 'default'; id: string; purpose: Exclude<WarehousePurpose, 'CUSTOMER_PICKUP'> }
  | { kind: 'schedule'; id: string; form: FulfillmentForm };

export function useShippingChange(id: string) {
  const client = useQueryClient(), { userId, active } = useLogisticsAccess();
  return useMutation({
    retry: false, meta: { silent: true },
    mutationFn: async (change: ShippingChange) => {
      if (!active) throw new Error('Shop chưa hoạt động. Không thể thay đổi vận chuyển.');
      const send = () => sellerLogisticsApi.shipping(id, change, client.getQueryData<ShippingTemplate[]>(logisticsKeys.templates(userId))?.find(row => row.warehouseId === id)?.version);
      try { return await send(); } catch (error) {
        if (logisticsErrorCode(error) !== 'TEMPLATE_VERSION_CONFLICT') throw error;
        await Promise.all([
          client.fetchQuery({ queryKey: logisticsKeys.config(userId), queryFn: () => sellerLogisticsApi.config(), staleTime: 0, retry: false }),
          client.fetchQuery({ queryKey: logisticsKeys.templates(userId), queryFn: () => sellerLogisticsApi.templates(), staleTime: 0, retry: false }),
        ]);
        return send();
      }
    },
    onSuccess: async (row) => {
      client.setQueryData<ShippingTemplate[]>(logisticsKeys.templates(userId), previous => [...(previous ?? []).filter(item => item.warehouseId !== row.warehouseId), row]);
      await client.invalidateQueries({ queryKey: sellerProductKeys.all(userId) });
    },
    onError: error => handleMutationError(client, userId, error),
  });
}
export function useShippingEstimate(id: string) {
  const { active, userId } = useLogisticsAccess(), client = useQueryClient();
  return useMutation({ retry: false, meta: { silent: true }, mutationFn: (form: EstimateForm) => {
    if (!active) throw new Error('Shop chưa hoạt động. Không thể ước tính phí.');
    return sellerLogisticsApi.estimate(id, form);
  }, onError: error => handleMutationError(client, userId, error) });
}

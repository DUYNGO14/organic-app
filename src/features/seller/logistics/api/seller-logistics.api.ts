import { z } from 'zod';
import type { AxiosRequestConfig } from 'axios';
import api, { getWithSession } from '@/lib/axios';
import { addressCatalogSchema, addressSearchSchema, warehouseSchema, type Warehouse, type WarehousePurpose } from '@/features/seller/logistics/schemas/warehouse.schema';
import { estimateResponseSchema, shippingChangeSchema, shippingConfigSchema, shippingTemplateSchema, type ShippingChange } from '@/features/seller/logistics/schemas/shipping.schema';
import { fulfillmentFormSchema, type FulfillmentForm, type WarehouseForm, type EstimateForm } from '@/features/seller/logistics/schemas/logistics-form.schema';
import { estimatePayload, warehousePayload } from '@/features/seller/logistics/utils/logistics-payload';

const session: AxiosRequestConfig & { requireSession: true } = { requireSession: true };
export function parseLogisticsResponse<T extends z.ZodType>(schema: T, value: unknown): z.output<T> {
  if (value && typeof value === 'object' && 'success' in value && value.success !== true) throw new Error('Máy chủ chưa xác nhận thao tác thành công.');
  const body = value && typeof value === 'object' && 'data' in value ? value.data : value;
  return schema.parse(body);
}
const path = (id: string) => `/seller/warehouses/${encodeURIComponent(id)}`;
export const sellerLogisticsApi = {
  warehouses: async (signal?: AbortSignal) => parseLogisticsResponse(z.array(warehouseSchema), (await getWithSession('/seller/warehouses', { signal })).data),
  warehouse: async (id: string, signal?: AbortSignal) => parseLogisticsResponse(warehouseSchema, (await getWithSession(path(id), { signal })).data),
  addresses: async (signal?: AbortSignal) => parseLogisticsResponse(addressCatalogSchema, (await getWithSession('/seller/logistics/addresses', { signal })).data),
  addressSearch: async (q: string, signal?: AbortSignal) => parseLogisticsResponse(addressSearchSchema, (await getWithSession('/seller/logistics/address-search', { params: { q }, signal })).data),
  config: async (signal?: AbortSignal) => parseLogisticsResponse(shippingConfigSchema, (await getWithSession('/seller/logistics/config', { signal })).data),
  templates: async (signal?: AbortSignal) => parseLogisticsResponse(z.array(shippingTemplateSchema), (await getWithSession('/seller/shipping/templates', { signal })).data),
  save: async (form: WarehouseForm, original?: Warehouse) => {
    const body = warehousePayload(form, original);
    const response = original ? await api.patch(path(original.id), body, session) : await api.post('/seller/warehouses', body, session);
    return parseLogisticsResponse(warehouseSchema, response.data);
  },
  stop: async (id: string) => {
    const response = await api.delete(path(id), session);
    // DELETE may return no resource; the caller reloads the canonical warehouse list.
    if (response.status !== 204 && response.data != null) z.object({ success: z.literal(true) }).parse(response.data);
    return id;
  },
  restore: async (id: string) => parseLogisticsResponse(warehouseSchema, (await api.patch(`${path(id)}/status`, { status: 'ACTIVE' }, session)).data),
  setDefault: async (id: string, purpose: Exclude<WarehousePurpose, 'CUSTOMER_PICKUP'>) => parseLogisticsResponse(warehouseSchema, (await api.patch(`${path(id)}/default`, { purpose }, session)).data),
  fulfillment: async (id: string, form: FulfillmentForm) => parseLogisticsResponse(warehouseSchema, (await api.put(`${path(id)}/fulfillment`, fulfillmentFormSchema.parse(form), session)).data),
  shipping: async (id: string, change: ShippingChange, expectedVersion?: number) => parseLogisticsResponse(shippingTemplateSchema, (await api.put(`${path(id)}/shipping-options`, { expectedVersion, change: shippingChangeSchema.parse(change) }, session)).data),
  estimate: async (id: string, form: EstimateForm) => parseLogisticsResponse(estimateResponseSchema, (await api.post('/seller/shipping/estimate', estimatePayload(id, form), session)).data),
};

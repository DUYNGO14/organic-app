import { getWithSession } from '@/lib/axios';
import { productLogisticsConfigSchema, productTemplatesSchema, productWarehousesSchema } from '@/features/seller/products/schemas/product-logistics.schema';
import { productShippingOptions } from '@/features/seller/products/utils/product-logistics';
const unwrap = (value: unknown): unknown => value && typeof value === 'object' && 'data' in value ? value.data : value;
export async function getProductLogistics(signal?: AbortSignal) {
  const [config, templates, warehouses] = await Promise.all([
    getWithSession<unknown>('/seller/logistics/config', { signal }), getWithSession<unknown>('/seller/shipping/templates', { signal }), getWithSession<unknown>('/seller/warehouses', { signal }),
  ]);
  return productShippingOptions(productLogisticsConfigSchema.parse(unwrap(config.data)), productTemplatesSchema.parse(unwrap(templates.data)), productWarehousesSchema.parse(unwrap(warehouses.data)));
}

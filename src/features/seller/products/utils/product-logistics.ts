import type { ProductLogisticsConfig, ProductTemplates, ProductWarehouses } from '@/features/seller/products/schemas/product-logistics.schema';
import type { ProductShipping, ProductIssue } from '@/features/seller/products/schemas/product-draft.schema';
export function productShippingOptions(config: ProductLogisticsConfig, templates: ProductTemplates, warehouses: ProductWarehouses) {
  return config.services.flatMap(service => {
    const id = service.id ?? service._id;
    if (!id || !service.policy || !['FREE', 'FIXED'].includes(service.policy.rate.type)) return [];
    const enabled = templates.some(template => {
      const warehouse = warehouses.find(w => (w.id ?? w._id) === template.warehouseId);
      return !!warehouse && warehouse.purposes.includes('DISPATCH') && (warehouse.sellerStatus == null || warehouse.sellerStatus === 'ACTIVE') && (warehouse.adminStatus == null || warehouse.adminStatus === 'NORMAL') && template.services.some(s => s.serviceId === id && s.enabled && s.available !== false);
    });
    return enabled ? [{ id, name: service.name, codSupported: service.policy.codSupported === true }] : [];
  });
}
export type ProductShippingOption = ReturnType<typeof productShippingOptions>[number];
export function validateShippingOptions(shipping: ProductShipping, options: ProductShippingOption[], codAvailable: boolean): ProductIssue[] {
  const errors: ProductIssue[] = [];
  const add = (fieldPath: string, message: string) => errors.push({ fieldPath, message, code: 'LOGISTICS_CONFIGURATION_INVALID' });
  if (shipping.logisticsMode === 'CUSTOM' && (!shipping.serviceIds?.length || shipping.serviceIds.some(id => !options.some(o => o.id === id)))) add('shipping.serviceIds', 'Chọn dịch vụ đang được bật tại kho của shop.');
  const selected = options.filter(o => shipping.logisticsMode !== 'CUSTOM' || shipping.serviceIds?.includes(o.id));
  if (shipping.codEnabled && (!codAvailable || !selected.some(o => o.codSupported))) add('shipping.codEnabled', 'Các dịch vụ đang áp dụng không hỗ trợ COD.');
  return errors;
}

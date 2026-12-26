import type { AddressCatalog, Warehouse } from '@/features/seller/logistics/schemas/warehouse.schema';
import { estimateFormSchema, warehouseFormSchema, type EstimateForm, type WarehouseForm } from '@/features/seller/logistics/schemas/logistics-form.schema';

export function warehouseDefaults(row?: Warehouse): WarehouseForm {
  return row ? { name: row.name, purposes: [...row.purposes], contact: { ...row.contact }, address: {
    provinceCode: row.address.provinceCode, wardCode: row.address.wardCode, addressLine: row.address.addressLine,
  } } : { name: '', purposes: ['DISPATCH'], contact: { name: '', phone: '' }, address: { provinceCode: '', wardCode: '', addressLine: '' } };
}
export function addressIsCurrent(address: WarehouseForm['address'], catalog: AddressCatalog) {
  return catalog.units.some(row => row.level === 'PROVINCE' && row.code === address.provinceCode) &&
    catalog.units.some(row => row.level === 'WARD' && row.code === address.wardCode && row.parentCode === address.provinceCode);
}
export function warehousePayload(value: WarehouseForm, original?: Warehouse) {
  const body = warehouseFormSchema.parse(value);
  const changed = original && (['provinceCode', 'wardCode', 'addressLine'] as const).some(key => body.address[key] !== original.address[key]);
  return { ...body, ...(changed ? { location: null } : {}) };
}
export function estimatePayload(warehouseId: string, value: EstimateForm) {
  const parsed = estimateFormSchema.parse(value);
  return { warehouseId, quantity: parsed.quantity, codEnabled: parsed.codEnabled, package: {
    weightGrams: parsed.weight * (parsed.weightUnit === 'kg' ? 1000 : 1),
    ...(parsed.lengthCm != null ? { lengthCm: parsed.lengthCm } : {}),
    ...(parsed.widthCm != null ? { widthCm: parsed.widthCm } : {}),
    ...(parsed.heightCm != null ? { heightCm: parsed.heightCm } : {}),
  } };
}

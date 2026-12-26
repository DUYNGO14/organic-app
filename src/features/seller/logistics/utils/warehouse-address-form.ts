import type { UseFormReturn } from 'react-hook-form';
import type { WarehouseForm } from '@/features/seller/logistics/schemas/logistics-form.schema';

type AddressForm = Pick<UseFormReturn<WarehouseForm>, 'setValue' | 'clearErrors' | 'getValues' | 'trigger'>;
export function selectWarehouseProvince(form: AddressForm, code: string | null) {
  if ((code ?? '') === form.getValues('address.provinceCode')) return;
  form.setValue('address.provinceCode', code ?? '', { shouldDirty: true });
  form.setValue('address.wardCode', '', { shouldDirty: true });
  form.clearErrors(['address.provinceCode', 'address.wardCode']);
}
export async function selectWarehouseWard(form: AddressForm, code: string | null) {
  form.setValue('address.wardCode', code ?? '', { shouldDirty: true, shouldTouch: true });
  await form.trigger('address.wardCode');
}
export async function reuseWarehouseAddress(form: AddressForm, address: WarehouseForm['address']) {
  form.setValue('address.provinceCode', address.provinceCode, { shouldDirty: true });
  form.setValue('address.wardCode', address.wardCode, { shouldDirty: true });
  form.setValue('address.addressLine', address.addressLine, { shouldDirty: true });
  await form.trigger(['address.provinceCode', 'address.wardCode', 'address.addressLine']);
}

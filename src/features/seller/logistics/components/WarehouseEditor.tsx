import { useState } from 'react';
import { Text } from 'react-native';
import { FormProvider, useForm, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { ConfirmModal, PrimaryBtn } from '@/components/common';
import { LogisticsPage } from './LogisticsPage';
import { WarehouseBasicFields } from './WarehouseBasicFields';
import { WarehouseAddressFields } from './WarehouseAddressFields';
import { warehouseFormSchema, type WarehouseForm } from '../schemas/logistics-form.schema';
import type { AddressCatalog, Warehouse } from '../schemas/warehouse.schema';
import { addressIsCurrent, warehouseDefaults } from '../utils/logistics-payload';
import { logisticsError, logisticsFieldErrors } from '../utils/logistics-errors';
import { useWarehouseMutation } from '../hooks/use-logistics-mutations';
import { useLogisticsExit } from '../hooks/use-logistics-exit';
import { useLogisticsAccess } from '../hooks/use-logistics';

export function WarehouseEditor({ warehouse, catalog }: { warehouse?: Warehouse; catalog: AddressCatalog }) {
  const form = useForm<WarehouseForm>({ resolver: zodResolver(warehouseFormSchema), defaultValues: warehouseDefaults(warehouse), mode: 'onTouched', reValidateMode: 'onChange' });
  const mutation = useWarehouseMutation(), { active } = useLogisticsAccess();
  const [error, setError] = useState('');
  const exit = useLogisticsExit(form.formState.isDirty, mutation.isPending);
  const disabled = mutation.isPending || !active;
  const save = form.handleSubmit(async value => {
    setError('');
    if (!addressIsCurrent(value.address, catalog)) { form.setError('address.wardCode', { message: 'Chọn tỉnh/xã thuộc danh mục hiện hành' }); return; }
    try {
      const saved = await mutation.mutateAsync({ kind: 'save', form: value, original: warehouse });
      if (typeof saved === 'string') return;
      exit.allow();
      router.replace({ pathname: '/seller-warehouse-detail', params: { warehouseId: saved.id } });
    } catch (failure) {
      setError(logisticsError(failure));
      const allowed = ['name', 'purposes', 'contact.name', 'contact.phone', 'address.provinceCode', 'address.wardCode', 'address.addressLine'];
      for (const issue of logisticsFieldErrors(failure)) if (allowed.includes(issue.fieldPath)) form.setError(issue.fieldPath as FieldPath<WarehouseForm>, { message: issue.message });
    }
  });
  return <FormProvider {...form}>
    <LogisticsPage title={warehouse ? 'Chỉnh sửa kho' : 'Thêm kho mới'} footer={<PrimaryBtn fullWidth title={warehouse ? 'Lưu thay đổi' : 'Tạo kho'} loading={mutation.isPending} disabled={disabled} onPress={() => void save()} />}>
      <WarehouseBasicFields disabled={disabled} />
      <WarehouseAddressFields catalog={catalog} disabled={disabled} />
      {error ? <Text accessibilityRole="alert" className="font-vietnam text-body-md text-danger">{error}</Text> : null}
    </LogisticsPage>
    <ConfirmModal {...exit.confirmation} />
  </FormProvider>;
}

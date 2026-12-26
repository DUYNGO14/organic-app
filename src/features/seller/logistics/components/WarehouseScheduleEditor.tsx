import { useState } from 'react';
import { Text, View } from 'react-native';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { MultiSelectInput } from '@/components/forms';
import { ConfirmModal, PrimaryBtn, SelectInput } from '@/components/common';
import type { Warehouse } from '@/features/seller/logistics/schemas/warehouse.schema';
import { fulfillmentFormSchema, type FulfillmentForm } from '@/features/seller/logistics/schemas/logistics-form.schema';
import { useWarehouseMutation } from '@/features/seller/logistics/hooks/use-logistics-mutations';
import { useLogisticsExit } from '@/features/seller/logistics/hooks/use-logistics-exit';
import { useLogisticsAccess } from '@/features/seller/logistics/hooks/use-logistics';
import { copyWorkingDay, dayOrder, weekDays } from '@/features/seller/logistics/utils/logistics-display';
import { logisticsError } from '@/features/seller/logistics/utils/logistics-errors';
import { LogisticsPage } from '@/features/seller/logistics/components/LogisticsPage';
import { WarehouseScheduleDay } from '@/features/seller/logistics/components/WarehouseScheduleDay';
import { LogisticsNumberField } from '@/features/seller/logistics/components/LogisticsNumberField';
import { WarehouseScheduleQuickSetup } from '@/features/seller/logistics/components/WarehouseScheduleQuickSetup';

export function WarehouseScheduleEditor({ warehouse }: { warehouse: Warehouse }) {
  const form = useForm<FulfillmentForm>({ resolver: zodResolver(fulfillmentFormSchema), defaultValues: {
    preparationMinutes: warehouse.fulfillment?.preparationMinutes ?? 0, workingHours: warehouse.fulfillment?.workingHours ?? [],
  } });
  const mutation = useWarehouseMutation(), { active } = useLogisticsAccess();
  const [quickDirty, setQuickDirty] = useState(false);
  const exit = useLogisticsExit(form.formState.isDirty || quickDirty, mutation.isPending);
  const [error, setError] = useState(''), [sourceDay, setSourceDay] = useState<number | null>(null), [targets, setTargets] = useState<string[]>([]), [copyConfirm, setCopyConfirm] = useState(false);
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [customPrep, setCustomPrep] = useState(![0, 15, 30, 60, 120].includes(warehouse.fulfillment?.preparationMinutes ?? 0));
  const minutes = useWatch({ control: form.control, name: 'preparationMinutes' });
  const disabled = mutation.isPending || !active;
  const save = form.handleSubmit(async value => {
    setError('');
    try { await mutation.mutateAsync({ kind: 'schedule', id: warehouse.id, form: value }); exit.allow(); router.back(); }
    catch (failure) { setError(logisticsError(failure)); }
  }, errors => {
    const index = errors.workingHours?.findIndex?.(item => !!item);
    if (index != null && index >= 0) setExpandedDay(form.getValues(`workingHours.${index}.day`));
    setError('Kiểm tra các trường được đánh dấu trước khi lưu.');
  });
  return <FormProvider {...form}>
    <LogisticsPage title="Giờ hoạt động" footer={<View className="gap-2">
      {quickDirty ? <Text className="text-center font-vietnam text-body-sm text-warning">Áp dụng hoặc hủy thay đổi ở phần Thiết lập nhanh trước khi lưu.</Text> : null}
      <PrimaryBtn fullWidth title="Lưu lịch" disabled={disabled || quickDirty} loading={mutation.isPending} onPress={() => void save()} />
    </View>}>
      <View className="gap-1 px-1">
        <Text numberOfLines={1} className="font-vietnam text-title-md text-ink">{warehouse.name}</Text>
        <Text className="font-vietnam text-body-sm text-muted">Lịch hàng tuần · Giờ Việt Nam (UTC+7)</Text>
      </View>
      <WarehouseScheduleQuickSetup disabled={disabled} onDraftChange={setQuickDirty} />
      <View className="overflow-hidden rounded-lg bg-surface">
        <Text className="px-4 pt-4 font-vietnam text-title-md text-ink">Lịch từng ngày</Text>
        <Text className="px-4 pb-2 pt-1 font-vietnam text-body-sm text-muted">Chạm vào ngày để sửa giờ hoặc đặt ngày nghỉ.</Text>
        {dayOrder.map(day => <View key={day}>
          <WarehouseScheduleDay day={day} disabled={disabled} expanded={expandedDay === day} onExpand={() => setExpandedDay(expandedDay === day ? null : day)} onCopy={() => { setSourceDay(day); setTargets([]); }} />
          {sourceDay === day ? <View className="gap-3 border-b border-border bg-surface-container-low p-4">
            <MultiSelectInput label={`Sao chép lịch ${weekDays[day]} sang`} value={targets} onChange={setTargets} disabled={disabled} options={dayOrder.filter(target => target !== day).map(target => ({ value: String(target), label: weekDays[target] }))} />
            <PrimaryBtn title="Áp dụng cho ngày đã chọn" variant="secondary" disabled={disabled || !targets.length} onPress={() => setCopyConfirm(true)} />
            <PrimaryBtn title="Hủy sao chép" variant="ghost" onPress={() => setSourceDay(null)} />
          </View> : null}
        </View>)}
      </View>
      <View className="gap-3 rounded-lg bg-surface p-4">
        <Text className="font-vietnam text-title-md text-ink">Chuẩn bị hàng</Text>
        <SelectInput label="Thời gian chuẩn bị" disabled={disabled} value={customPrep ? 'custom' : String(minutes)}
          options={[{ value: '0', label: 'Sẵn sàng ngay' }, { value: '15', label: '15 phút' }, { value: '30', label: '30 phút' }, { value: '60', label: '1 giờ' }, { value: '120', label: '2 giờ' }, { value: 'custom', label: 'Tùy chỉnh số phút' }]}
          onChange={value => {
            setCustomPrep(value === 'custom');
            if (value && value !== 'custom') form.setValue('preparationMinutes', Number(value), { shouldDirty: true, shouldValidate: true });
          }} />
        {customPrep ? <LogisticsNumberField control={form.control} name="preparationMinutes" label="Số phút chuẩn bị" required integer disabled={disabled} /> : null}
      </View>
      {error ? <Text accessibilityRole="alert" className="font-vietnam text-body-md text-danger">{error}</Text> : null}
    </LogisticsPage>
    <ConfirmModal {...exit.confirmation} />
    <ConfirmModal visible={copyConfirm} title="Thay lịch các ngày đã chọn?" message="Lịch hiện tại của các ngày đã chọn sẽ được thay bằng lịch nguồn. Thay đổi chỉ được lưu khi nhấn Lưu lịch làm việc."
      confirmLabel="Áp dụng" cancelLabel="Để sau" onClose={() => setCopyConfirm(false)} onConfirm={() => {
        if (sourceDay === null) return;
        form.setValue('workingHours', copyWorkingDay(form.getValues('workingHours'), sourceDay, targets.map(Number)), { shouldDirty: true, shouldValidate: true });
        setSourceDay(null);
      }} />
  </FormProvider>;
}

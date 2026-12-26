import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Checkbox, ControlledSelectInput, PrimaryBtn } from '@/components/common';
import { estimateFormSchema, type EstimateForm } from '@/features/seller/logistics/schemas/logistics-form.schema';
import type { Warehouse } from '@/features/seller/logistics/schemas/warehouse.schema';
import { useShippingEstimate } from '@/features/seller/logistics/hooks/use-logistics-mutations';
import { formatEstimateTime, formatVnd } from '@/features/seller/logistics/utils/shipping-display';
import { logisticsError } from '@/features/seller/logistics/utils/logistics-errors';
import { LogisticsNumberField } from '@/features/seller/logistics/components/LogisticsNumberField';

export function ShippingEstimateForm({ warehouse }: { warehouse: Warehouse }) {
  const form = useForm<EstimateForm>({ resolver: zodResolver(estimateFormSchema), defaultValues: { weightUnit: 'g', quantity: 1, codEnabled: false } });
  const estimate = useShippingEstimate(warehouse.id), { reset } = estimate;
  const values = useWatch({ control: form.control }), signature = JSON.stringify(values);
  useEffect(() => { reset(); }, [signature, reset]);
  const submit = form.handleSubmit(async value => { try { await estimate.mutateAsync(value); } catch { /* Render the mutation error below. */ } });
  const disabled = estimate.isPending;
  return <View className="gap-4">
    <View className="gap-2 px-1">
      <Text className="font-vietnam text-title-md text-ink">{warehouse.name}</Text>
      <Text className="font-vietnam text-body-sm text-muted">Ước tính nội bộ theo chính sách hiện hành, chưa xác nhận giao được đến địa chỉ người mua.</Text>
      {!warehouse.fulfillment?.workingHours.length ? <Text className="font-vietnam text-body-sm text-warning">Kho chưa có giờ hoạt động; dịch vụ có thể chưa ước tính được.</Text> : null}
    </View>
    <View className="gap-4 rounded-lg bg-surface p-4">
      <View className="flex-row items-start gap-3">
        <View className="min-w-0 flex-1"><LogisticsNumberField control={form.control} name="weight" label="Trọng lượng / kiện" required disabled={disabled} /></View>
        <View className="w-28"><ControlledSelectInput control={form.control} name="weightUnit" label="Đơn vị" disabled={disabled} options={[{ value: 'g', label: 'Gam' }, { value: 'kg', label: 'Kg' }]} /></View>
      </View>
      <Text className="font-vietnam text-label-md text-ink">Kích thước mỗi kiện (cm)</Text>
      <Text className="font-vietnam text-body-sm text-muted">Một số dịch vụ yêu cầu đầy đủ kích thước để tính phí.</Text>
      <View className="flex-row items-start gap-2">
        <View className="min-w-0 flex-1"><LogisticsNumberField control={form.control} name="lengthCm" label="Dài" disabled={disabled} /></View>
        <View className="min-w-0 flex-1"><LogisticsNumberField control={form.control} name="widthCm" label="Rộng" disabled={disabled} /></View>
        <View className="min-w-0 flex-1"><LogisticsNumberField control={form.control} name="heightCm" label="Cao" disabled={disabled} /></View>
      </View>
      <LogisticsNumberField control={form.control} name="quantity" label="Số kiện (1–99)" required integer disabled={disabled} />
      <Controller control={form.control} name="codEnabled" render={({ field }) => <Checkbox label="Thanh toán khi nhận hàng (COD)" checked={field.value} onCheckedChange={field.onChange} disabled={disabled} />} />
      <PrimaryBtn fullWidth title="Xem phí dự kiến" loading={estimate.isPending} onPress={() => void submit()} />
    </View>
    {estimate.error ? <Text accessibilityRole="alert" className="font-vietnam text-body-md text-danger">{logisticsError(estimate.error)}</Text> : null}
    {estimate.data ? <View className="gap-3">
      <Text className="font-vietnam text-title-md text-ink">Kết quả ước tính</Text>
      {estimate.data.options.map((option, index) => <View key={`${option.name}-${index}`} className="gap-2 rounded-lg bg-surface-container-low p-4">
        <Text className="font-vietnam text-label-lg text-ink">{option.name}</Text>
        <Text className="font-vietnam text-title-md text-primary">{formatVnd(option.fee)}</Text>
        {option.feePerPackage != null ? <Text className="font-vietnam text-body-sm text-muted">{formatVnd(option.feePerPackage)} / kiện · {option.packageCount} kiện</Text> : null}
        <Text className="font-vietnam text-body-sm text-muted">Sẵn sàng: {formatEstimateTime(option.readyAt)}</Text>
        {option.etaFrom && option.etaTo ? <Text className="font-vietnam text-body-sm text-muted">Dự kiến: {formatEstimateTime(option.etaFrom)} – {formatEstimateTime(option.etaTo)}</Text> : null}
      </View>)}
      {!estimate.data.options.length ? <Text className="font-vietnam text-body-md text-muted">Không có phương thức phù hợp với kiện hàng này.</Text> : null}
      {estimate.data.unavailable.map((item, index) => <Text key={`${item.code}-${index}`} className="font-vietnam text-body-sm text-warning">{item.message}</Text>)}
      <Text className="font-vietnam text-body-sm text-muted">Thời gian hiển thị theo giờ Việt Nam. Phí dự kiến không phải báo giá thanh toán.</Text>
    </View> : null}
  </View>;
}

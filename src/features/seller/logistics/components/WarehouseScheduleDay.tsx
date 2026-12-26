import { Pressable, Switch, Text, View } from 'react-native';
import { useFormContext, useWatch } from 'react-hook-form';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react-native';
import { DateTimeInput, IconButton } from '@/components/common';
import { useAppColors } from '@/hooks/use-app-colors';
import type { FulfillmentForm } from '@/features/seller/logistics/schemas/logistics-form.schema';
import { dateToTime, timeToDate, weekDays } from '@/features/seller/logistics/utils/logistics-display';
import { dailyScheduleLabel } from '@/features/seller/logistics/utils/warehouse-schedule';

export function WarehouseScheduleDay({ day, disabled, expanded, onExpand, onCopy }: {
  day: number; disabled: boolean; expanded: boolean; onExpand: () => void; onCopy: () => void;
}) {
  const { control, setValue, getValues, formState: { errors } } = useFormContext<FulfillmentForm>(), colors = useAppColors();
  const hours = useWatch({ control, name: 'workingHours' });
  const rows = hours.map((hour, index) => ({ hour, index })).filter(row => row.hour.day === day);
  const hasError = rows.some(({ index }) => !!errors.workingHours?.[index]);
  const setHours = (value: FulfillmentForm['workingHours']) => setValue('workingHours', value, { shouldDirty: true, shouldValidate: true });
  const updateTime = (index: number, key: 'start' | 'end', date: Date | null) => {
    if (date) setHours(getValues('workingHours').map((row, i) => i === index ? { ...row, [key]: dateToTime(date) } : row));
  };
  return <View className={`border-b border-border ${expanded ? 'bg-surface-container-low' : 'bg-surface'}`}>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={onExpand} className="min-h-16 flex-row items-center gap-3 px-4 py-3">
      <View className={`h-2 w-2 rounded-full ${hasError ? 'bg-danger' : rows.length ? 'bg-primary' : 'bg-border-strong'}`} />
      <Text className="w-20 font-vietnam text-label-md text-ink">{weekDays[day]}</Text>
      <Text numberOfLines={2} className={`flex-1 text-right font-vietnam text-body-sm ${hasError ? 'text-danger' : 'text-muted'}`}>{hasError ? 'Kiểm tra giờ' : dailyScheduleLabel(hours, day)}</Text>
      {expanded ? <ChevronUp size={16} color={colors.primary} /> : <ChevronDown size={16} color={colors.muted} />}
    </Pressable>
    {expanded ? <View className="gap-3 px-4 pb-3">
      <View className="min-h-12 flex-row items-center justify-between">
        <Text className="font-vietnam text-body-sm text-ink">Mở cửa ngày này</Text>
        <Switch accessibilityLabel={`Mở cửa ${weekDays[day]}`} disabled={disabled} value={rows.length > 0} trackColor={{ false: colors.border, true: colors.primary }}
          onValueChange={checked => setHours(checked ? [...getValues('workingHours'), { day, start: '08:00', end: '17:00' }] : getValues('workingHours').filter(row => row.day !== day))} />
      </View>
      {rows.map(({ hour, index }, position) => <View key={index} className="flex-row items-start gap-2">
        <View className="min-w-0 flex-1"><DateTimeInput label={`Ca ${position + 1} · Từ`} mode="time" disabled={disabled} value={timeToDate(hour.start)} onChange={date => updateTime(index, 'start', date)} error={errors.workingHours?.[index]?.start?.message} /></View>
        <View className="min-w-0 flex-1"><DateTimeInput label="Đến" mode="time" disabled={disabled} value={timeToDate(hour.end)} onChange={date => updateTime(index, 'end', date)} error={errors.workingHours?.[index]?.end?.message} /></View>
        <IconButton label={`Xóa ca ${position + 1} ${weekDays[day]}`} disabled={disabled} icon={<Trash2 size={18} color={colors.danger} />} className="mt-6 min-h-12 min-w-12" onPress={() => setHours(getValues('workingHours').filter((_, i) => i !== index))} />
      </View>)}
      {rows.length ? <View className="flex-row items-center justify-between gap-2">
        <Pressable accessibilityRole="button" disabled={disabled} onPress={() => setHours([...getValues('workingHours'), { day, start: '13:00', end: '17:00' }])} className="min-h-12 flex-row items-center gap-1">
          <Plus size={16} color={colors.primary} /><Text className="font-vietnam text-label-md text-primary">Thêm ca</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={disabled} onPress={onCopy} className="min-h-12 justify-center">
          <Text className="font-vietnam text-label-md text-primary">Sao chép ngày này</Text>
        </Pressable>
      </View> : null}
    </View> : null}
  </View>;
}

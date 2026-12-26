import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFormContext } from 'react-hook-form';
import { CalendarClock, ChevronDown, ChevronUp } from 'lucide-react-native';
import { Checkbox, ConfirmModal, DateTimeInput, PrimaryBtn } from '@/components/common';
import { useAppColors } from '@/hooks/use-app-colors';
import { fulfillmentFormSchema, type FulfillmentForm } from '@/features/seller/logistics/schemas/logistics-form.schema';
import type { WorkingHour } from '@/features/seller/logistics/schemas/warehouse.schema';
import { dateToTime, dayOrder, timeToDate } from '@/features/seller/logistics/utils/logistics-display';
import { applyScheduleToDays, schedulePresets } from '@/features/seller/logistics/utils/warehouse-schedule';

export function WarehouseScheduleQuickSetup({ disabled, onDraftChange }: { disabled: boolean; onDraftChange: (dirty: boolean) => void }) {
  const form = useFormContext<FulfillmentForm>(), colors = useAppColors();
  const [custom, setCustom] = useState(false), [days, setDays] = useState([1, 2, 3, 4, 5, 6]);
  const [intervals, setIntervals] = useState([{ start: '08:00', end: '17:00' }]);
  const [pending, setPending] = useState<{ hours: WorkingHour[]; label: string; wholeWeek: boolean } | null>(null), [notice, setNotice] = useState(''), [error, setError] = useState('');
  const apply = (hours: WorkingHour[], label: string) => {
    form.setValue('workingHours', hours, { shouldDirty: true, shouldValidate: true });
    setNotice(`Đã áp dụng ${label}. Nhấn Lưu lịch để hoàn tất.`); setPending(null); onDraftChange(false);
  };
  const request = (hours: WorkingHour[], label: string, wholeWeek = false) => {
    setError(''); setNotice('');
    const result = fulfillmentFormSchema.safeParse({ preparationMinutes: 0, workingHours: hours });
    if (!result.success) { setError('Kiểm tra giờ kết thúc sau giờ bắt đầu và các ca không trùng nhau.'); return; }
    if (form.getValues('workingHours').length) setPending({ hours, label, wholeWeek });
    else apply(hours, label);
  };
  const update = (index: number, key: 'start' | 'end', date: Date | null) => {
    if (date) { setIntervals(current => current.map((row, i) => i === index ? { ...row, [key]: dateToTime(date) } : row)); onDraftChange(true); }
  };
  return <View className="gap-3 rounded-lg bg-surface p-4">
    <View className="flex-row items-center gap-2">
      <CalendarClock size={18} color={colors.primary} />
      <Text className="font-vietnam text-title-md text-ink">Thiết lập nhanh</Text>
    </View>
    <Text className="font-vietnam text-body-sm text-muted">Chọn mẫu lịch, sau đó chỉnh riêng ngày cần thay đổi.</Text>
    <View className="flex-row flex-wrap justify-between gap-y-2">
      {schedulePresets.map(preset => <Pressable key={preset.id} accessibilityRole="button" disabled={disabled}
        style={{ width: '48.5%' }} className={`min-h-20 justify-center gap-1 rounded-md border border-border px-3 py-3 active:bg-surface-container ${disabled ? 'opacity-50' : ''}`}
        onPress={() => {
          setDays([...preset.days]); setIntervals(preset.intervals.map(row => ({ ...row })));
          request(applyScheduleToDays([], preset.days, preset.intervals), preset.title, true);
        }}>
        <Text className="font-vietnam text-label-md text-primary">{preset.title}</Text>
        <Text className="font-vietnam text-label-sm text-muted">{preset.caption}</Text>
      </Pressable>)}
    </View>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: custom, disabled }} disabled={disabled} onPress={() => setCustom(!custom)} className="min-h-12 flex-row items-center justify-between gap-2">
      <Text className="font-vietnam text-label-md text-primary">Tùy chỉnh nhiều ngày</Text>
      {custom ? <ChevronUp size={18} color={colors.primary} /> : <ChevronDown size={18} color={colors.primary} />}
    </Pressable>
    {custom ? <View className="gap-3 border-t border-border pt-3">
      <Text className="font-vietnam text-body-sm text-muted">Chọn ngày và giờ, rồi nhấn Áp dụng để cập nhật lịch bên dưới.</Text>
      <View className="flex-row gap-1">
        {dayOrder.map(day => <Pressable key={day} accessibilityRole="checkbox" accessibilityLabel={day === 0 ? 'Chủ nhật' : `Thứ ${day + 1}`} accessibilityState={{ checked: days.includes(day), disabled }} disabled={disabled}
          className={`min-h-12 min-w-0 flex-1 items-center justify-center rounded ${days.includes(day) ? 'bg-primary' : 'bg-surface-container-low'}`}
          onPress={() => { setDays(current => current.includes(day) ? current.filter(value => value !== day) : [...current, day]); onDraftChange(true); }}>
          <Text className={`font-vietnam text-label-sm ${days.includes(day) ? 'text-on-primary' : 'text-muted'}`}>{day === 0 ? 'CN' : `T${day + 1}`}</Text>
        </Pressable>)}
      </View>
      {intervals.map((interval, index) => <View key={index} className="flex-row gap-3">
        <View className="min-w-0 flex-1"><DateTimeInput label={intervals.length > 1 ? `Ca ${index + 1} · Từ` : 'Mở cửa'} mode="time" disabled={disabled} value={timeToDate(interval.start)} onChange={date => update(index, 'start', date)} /></View>
        <View className="min-w-0 flex-1"><DateTimeInput label={intervals.length > 1 ? `Ca ${index + 1} · Đến` : 'Đóng cửa'} mode="time" disabled={disabled} value={timeToDate(interval.end)} onChange={date => update(index, 'end', date)} /></View>
      </View>)}
      <Checkbox label="Có nghỉ trưa / chia 2 ca" checked={intervals.length === 2} disabled={disabled} onCheckedChange={checked => { setIntervals(checked ? [{ start: '08:00', end: '12:00' }, { start: '13:00', end: '17:00' }] : [{ start: intervals[0].start, end: intervals[intervals.length - 1].end }]); onDraftChange(true); }} />
      <PrimaryBtn fullWidth variant="secondary" title={`Áp dụng cho ${days.length} ngày`} disabled={disabled || !days.length}
        onPress={() => request(applyScheduleToDays(form.getValues('workingHours'), days, intervals), `${days.length} ngày đã chọn`)} />
      <Pressable accessibilityRole="button" disabled={disabled} className="min-h-12 items-center justify-center" onPress={() => { setCustom(false); setDays([1, 2, 3, 4, 5, 6]); setIntervals([{ start: '08:00', end: '17:00' }]); onDraftChange(false); setError(''); }}>
        <Text className="font-vietnam text-label-md text-muted">Hủy chỉnh nhanh</Text>
      </Pressable>
    </View> : null}
    {notice ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-primary">{notice}</Text> : null}
    {error ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{error}</Text> : null}
    <ConfirmModal visible={!!pending} title="Áp dụng lịch mới?" message={`${pending?.wholeWeek ? 'Thay lịch cả tuần' : 'Chỉ thay lịch các ngày đã chọn'} bằng “${pending?.label}”. Thay đổi chỉ được lưu khi nhấn Lưu lịch.`}
      confirmLabel="Áp dụng" cancelLabel="Giữ lịch cũ" onClose={() => setPending(null)} onConfirm={() => { if (pending) apply(pending.hours, pending.label); }} />
  </View>;
}

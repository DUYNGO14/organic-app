import type { WorkingHour } from '@/features/seller/logistics/schemas/warehouse.schema';
import { dayOrder, weekDays } from '@/features/seller/logistics/utils/logistics-display';

export const schedulePresets = [
  { id: 'six-days', title: 'Thứ 2 – Thứ 7', caption: '08:00–17:00 · Nghỉ CN', days: [1, 2, 3, 4, 5, 6], intervals: [{ start: '08:00', end: '17:00' }] },
  { id: 'office', title: 'Giờ hành chính', caption: 'T2–T7 · 08–12 & 13–17', days: [1, 2, 3, 4, 5, 6], intervals: [{ start: '08:00', end: '12:00' }, { start: '13:00', end: '17:00' }] },
  { id: 'weekdays', title: 'Thứ 2 – Thứ 6', caption: '08:00–17:00 · Nghỉ T7, CN', days: [1, 2, 3, 4, 5], intervals: [{ start: '08:00', end: '17:00' }] },
  { id: 'everyday', title: 'Cả tuần', caption: '08:00–17:00 mỗi ngày', days: [1, 2, 3, 4, 5, 6, 0], intervals: [{ start: '08:00', end: '17:00' }] },
];
export function applyScheduleToDays(hours: WorkingHour[], days: number[], intervals: Pick<WorkingHour, 'start' | 'end'>[]) {
  return [...hours.filter(row => !days.includes(row.day)), ...[...new Set(days)].flatMap(day => intervals.map(interval => ({ day, ...interval })))];
}
export function dailyScheduleLabel(hours: WorkingHour[], day: number) {
  return hours.filter(row => row.day === day).sort((a, b) => a.start.localeCompare(b.start)).map(row => `${row.start}–${row.end}`).join(', ') || 'Nghỉ';
}
export function summarizeWorkingHours(hours: WorkingHour[]) {
  const groups: { days: number[]; hours: string }[] = [];
  for (const day of dayOrder) {
    const label = dailyScheduleLabel(hours, day), previous = groups[groups.length - 1];
    if (previous?.hours === label) previous.days.push(day);
    else groups.push({ days: [day], hours: label });
  }
  return groups.map(group => ({
    label: group.days.length === 7 ? 'Mỗi ngày' : group.days.length === 1 ? weekDays[group.days[0]] : `${weekDays[group.days[0]]} – ${weekDays[group.days[group.days.length - 1]]}`,
    hours: group.hours,
  }));
}

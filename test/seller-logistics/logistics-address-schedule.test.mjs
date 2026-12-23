import test from 'node:test';
import assert from 'node:assert/strict';
import { createFormControl } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { warehouseFormSchema, fulfillmentFormSchema } from '../../src/features/seller/logistics/schemas/logistics-form.schema.ts';
import { warehouseDefaults } from '../../src/features/seller/logistics/utils/logistics-payload.ts';
import { selectWarehouseProvince, selectWarehouseWard, reuseWarehouseAddress } from '../../src/features/seller/logistics/utils/warehouse-address-form.ts';
import { schedulePresets, applyScheduleToDays, dailyScheduleLabel, summarizeWorkingHours } from '../../src/features/seller/logistics/utils/warehouse-schedule.ts';

function addressForm(t) {
  const form = createFormControl({ resolver: zodResolver(warehouseFormSchema), defaultValues: warehouseDefaults() });
  form.register('address.provinceCode'); form.register('address.wardCode'); form.register('address.addressLine');
  const unsubscribe = form.subscribe({ formState: { values: true, errors: true }, callback: () => {} });
  t.after(unsubscribe);
  return form;
}
test('selecting a ward clears the previous required error without submitting the entire warehouse', async t => {
  const form = addressForm(t);
  selectWarehouseProvince(form, '46');
  await form.trigger('address.wardCode');
  assert.equal(form.getFieldState('address.wardCode').invalid, true);
  await selectWarehouseWard(form, '19815');
  assert.equal(form.getValues('address.wardCode'), '19815');
  assert.equal(form.getFieldState('address.wardCode').invalid, false);
  assert.equal(form.getFieldState('address.wardCode').isDirty, true);
  assert.equal(form.getFieldState('address.wardCode').isTouched, true);
});
test('changing province clears the old ward without immediately showing a new required error', async t => {
  const form = addressForm(t);
  selectWarehouseProvince(form, '46');
  await selectWarehouseWard(form, '19815');
  selectWarehouseProvince(form, '46');
  assert.equal(form.getValues('address.wardCode'), '19815');
  selectWarehouseProvince(form, '01');
  assert.equal(form.getValues('address.wardCode'), '');
  assert.equal(form.getFieldState('address.wardCode').invalid, false);
  assert.equal(await form.trigger('address.wardCode'), false);
  await selectWarehouseWard(form, '00001');
  assert.equal(form.getFieldState('address.wardCode').invalid, false);
});
test('clearing a ward remains invalid and reusing an address validates all dependent fields', async t => {
  const form = addressForm(t);
  await selectWarehouseWard(form, null);
  assert.equal(form.getFieldState('address.wardCode').invalid, true);
  await reuseWarehouseAddress(form, { provinceCode: '01', wardCode: '00001', addressLine: '12 Đường A' });
  assert.equal(form.getFieldState('address.wardCode').invalid, false);
  assert.equal(form.getFieldState('address.provinceCode').invalid, false);
  assert.equal(form.getValues('address.addressLine'), '12 Đường A');
});
test('quick presets produce valid schedules, including Mon–Sat with a real lunch break', () => {
  for (const preset of schedulePresets) {
    const hours = applyScheduleToDays([], preset.days, preset.intervals);
    assert.equal(fulfillmentFormSchema.safeParse({ preparationMinutes: 30, workingHours: hours }).success, true);
  }
  const office = schedulePresets.find(row => row.id === 'office');
  const hours = applyScheduleToDays([], office.days, office.intervals);
  assert.equal(hours.length, 12);
  assert.equal(dailyScheduleLabel(hours, 1), '08:00–12:00, 13:00–17:00');
  assert.equal(dailyScheduleLabel(hours, 0), 'Nghỉ');
});
test('bulk editing preserves unselected days and does not mutate the original split-day data', () => {
  const original = [{ day: 0, start: '09:00', end: '11:00' }, { day: 1, start: '07:00', end: '12:00' }, { day: 1, start: '13:00', end: '18:00' }];
  const before = structuredClone(original);
  const next = applyScheduleToDays(original, [1, 2, 2], [{ start: '08:30', end: '17:30' }]);
  assert.deepEqual(original, before);
  assert.deepEqual(next.filter(row => row.day === 0), original.filter(row => row.day === 0));
  assert.equal(next.filter(row => row.day === 2).length, 1);
  assert.equal(dailyScheduleLabel(next, 1), '08:30–17:30');
});
test('detail summary groups only consecutive days with identical schedules', () => {
  const hours = applyScheduleToDays([], [1, 2, 3, 4, 5, 6], [{ start: '08:00', end: '17:00' }]);
  assert.deepEqual(summarizeWorkingHours(hours), [
    { label: 'Thứ hai – Thứ bảy', hours: '08:00–17:00' }, { label: 'Chủ nhật', hours: 'Nghỉ' },
  ]);
  const allWeek = applyScheduleToDays(hours, [0], [{ start: '08:00', end: '17:00' }]);
  assert.deepEqual(summarizeWorkingHours(allWeek), [{ label: 'Mỗi ngày', hours: '08:00–17:00' }]);
  const before = structuredClone(allWeek);
  summarizeWorkingHours(allWeek);
  assert.deepEqual(allWeek, before);
});

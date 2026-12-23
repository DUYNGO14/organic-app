import test from 'node:test';
import assert from 'node:assert/strict';
import { warehouseSchema, addressCatalogSchema } from '../../src/features/seller/logistics/schemas/warehouse.schema.ts';
import { fulfillmentFormSchema, warehouseFormSchema, estimateFormSchema } from '../../src/features/seller/logistics/schemas/logistics-form.schema.ts';
import { warehouseDefaults, warehousePayload, addressIsCurrent, estimatePayload } from '../../src/features/seller/logistics/utils/logistics-payload.ts';
import { copyWorkingDay, filterWarehouses, isWarehouseAvailable } from '../../src/features/seller/logistics/utils/logistics-display.ts';
import { shippingAvailability, hasRemainingMethod } from '../../src/features/seller/logistics/utils/shipping-display.ts';
import { catalog, warehouse, service, template } from './fixtures.mjs';

test('warehouse responses normalize IDs without inventing missing statuses or IDs', () => {
  assert.equal(warehouseSchema.parse(warehouse).id, 'warehouse-1');
  assert.equal(warehouseSchema.safeParse({ ...warehouse, _id: undefined }).success, false);
  assert.equal(warehouseSchema.safeParse({ ...warehouse, adminStatus: undefined }).success, false);
  assert.equal(warehouseSchema.parse({ ...warehouse, location: null, fulfillment: null }).fulfillment, null);
});
test('Adigo catalog retains leading zeros and checks ward parent relationships', () => {
  const parsed = addressCatalogSchema.parse(catalog);
  assert.equal(parsed.units[2].code, '00001');
  assert.equal(parsed.sourceVersion, '2026-11');
  assert.equal(addressIsCurrent(warehouse.address, parsed), true);
  assert.equal(addressIsCurrent({ ...warehouse.address, wardCode: '00002' }, parsed), false);
  assert.equal(addressIsCurrent({ ...warehouse.address, provinceCode: '99' }, parsed), false);
});
test('warehouse form rejects missing purposes, invalid phone and oversized names', () => {
  const form = warehouseDefaults(warehouseSchema.parse(warehouse));
  assert.equal(warehouseFormSchema.safeParse(form).success, true);
  for (const patch of [{ purposes: [] }, { contact: { name: 'An', phone: '123' } }, { contact: { name: 'An', phone: '+14155552671' } }, { name: 'A'.repeat(51) }]) {
    assert.equal(warehouseFormSchema.safeParse({ ...form, ...patch }).success, false);
  }
  assert.equal(warehouseFormSchema.safeParse(warehouseDefaults()).success, false);
});
test('warehouse payload strips server fields and only clears location when address changes', () => {
  const original = warehouseSchema.parse({ ...warehouse, location: { type: 'Point', coordinates: [105, 21] } });
  const form = { ...warehouseDefaults(original), sellerId: 'other', code: 'BAD', locationSource: 'GOOGLE_MAP_PIN' };
  const unchanged = warehousePayload(form, original);
  assert.deepEqual(Object.keys(unchanged).sort(), ['address', 'contact', 'name', 'purposes']);
  assert.equal('provinceName' in unchanged.address, false);
  const moved = warehousePayload({ ...form, address: { ...form.address, addressLine: '99 Đường B' } }, original);
  assert.equal(moved.location, null);
  assert.equal('location' in warehousePayload(form), false);
});
test('weekly schedule accepts adjacent intervals, retains split days and rejects overlap or reversed times', () => {
  const hours = [{ day: 1, start: '08:00', end: '12:00' }, { day: 1, start: '12:00', end: '17:00' }];
  assert.deepEqual(fulfillmentFormSchema.parse({ preparationMinutes: 30, workingHours: hours }).workingHours, hours);
  for (const row of [{ day: 1, start: '11:00', end: '13:00' }, { day: 2, start: '17:00', end: '08:00' }, { day: 0, start: '25:00', end: '26:00' }]) {
    assert.equal(fulfillmentFormSchema.safeParse({ preparationMinutes: 0, workingHours: [...hours, row] }).success, false);
  }
  assert.equal(fulfillmentFormSchema.safeParse({ preparationMinutes: 10081, workingHours: [] }).success, false);
  assert.equal(fulfillmentFormSchema.safeParse({ preparationMinutes: 0, workingHours: [] }).success, true);
});
test('copying a split-day schedule replaces only selected target days without mutating the source', () => {
  const hours = [{ day: 1, start: '08:00', end: '12:00' }, { day: 1, start: '13:00', end: '17:00' }, { day: 2, start: '09:00', end: '11:00' }, { day: 3, start: '09:00', end: '10:00' }];
  const before = structuredClone(hours), result = copyWorkingDay(hours, 1, [2]);
  assert.deepEqual(hours, before);
  assert.deepEqual(result.filter(row => row.day === 2).map(row => [row.start, row.end]), [['08:00', '12:00'], ['13:00', '17:00']]);
  assert.deepEqual(result.filter(row => row.day === 3), hours.filter(row => row.day === 3));
});
test('estimate converts kilograms and never sends product, buyer, policy or template fields', () => {
  const payload = estimatePayload('warehouse-1', { weight: 1.25, weightUnit: 'kg', quantity: 2, codEnabled: true, buyerAddress: 'hidden', templateId: 'legacy' });
  assert.deepEqual(payload, { warehouseId: 'warehouse-1', quantity: 2, codEnabled: true, package: { weightGrams: 1250 } });
  for (const patch of [{ weight: 0 }, { quantity: 100 }, { lengthCm: -1 }]) {
    assert.equal(estimateFormSchema.safeParse({ weight: 500, weightUnit: 'g', quantity: 1, codEnabled: false, ...patch }).success, false);
  }
});
test('availability and list filtering keep Seller and Admin statuses independent', () => {
  const row = warehouseSchema.parse(warehouse), suspended = { ...row, id: 'suspended', adminStatus: 'SUSPENDED' };
  assert.equal(isWarehouseAvailable(suspended), false);
  assert.deepEqual(filterWarehouses([row, suspended], 'kho da lat', 'RETURN', 'ACTIVE').map(item => item.id), [row.id]);
  assert.deepEqual(filterWarehouses([row, suspended], '', '', 'SUSPENDED').map(item => item.id), ['suspended']);
});
test('shipping selection excludes unsupported policies and scheduled delivery without hiding saved selections', () => {
  const row = warehouseSchema.parse(warehouse);
  assert.equal(shippingAvailability(row, service), undefined);
  assert.ok(shippingAvailability(row, { ...service, code: 'SCHEDULED' }));
  assert.ok(shippingAvailability({ ...row, purposes: ['RETURN'] }, service));
  assert.ok(shippingAvailability(row, { ...service, policy: null }));
  assert.equal(hasRemainingMethod(template, 'service', 'service-1'), true);
  assert.equal(hasRemainingMethod({ ...template, pickup: { enabled: false } }, 'service', 'service-1'), false);
});

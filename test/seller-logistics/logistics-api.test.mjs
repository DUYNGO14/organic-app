import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { warehouse, catalog, template } from './fixtures.mjs';

const transportKey = Symbol.for('adigo.test.logistics-api');
const transportUrl = new URL('./test-transport', import.meta.url).href;
registerHooks({
  resolve(specifier, context, next) {
    return specifier === '@/lib/axios' ? { url: transportUrl, shortCircuit: true } : next(specifier, context);
  },
  load(url, context, next) {
    if (url !== transportUrl) return next(url, context);
    return { format: 'module', shortCircuit: true, source: `
      const call = (...args) => globalThis[Symbol.for('adigo.test.logistics-api')](...args);
      export const getWithSession = (url, config) => call('GET', url, undefined, { ...config, requireSession: true });
      export default Object.fromEntries(['post', 'patch', 'put', 'delete'].map(method => [method, (url, body, config) => call(method.toUpperCase(), url, method === 'delete' ? undefined : body, method === 'delete' ? body : config)]));
    ` };
  },
});
const { sellerLogisticsApi: api, parseLogisticsResponse } = await import('../../src/features/seller/logistics/api/seller-logistics.api.ts');
const { warehouseDefaults } = await import('../../src/features/seller/logistics/utils/logistics-payload.ts');
const { warehouseSchema } = await import('../../src/features/seller/logistics/schemas/warehouse.schema.ts');

function mock(t, response) {
  const calls = [];
  globalThis[transportKey] = async (...args) => { calls.push(args); return { status: 200, data: { success: true, data: response } }; };
  t.after(() => { delete globalThis[transportKey]; });
  return calls;
}
test('address catalog requests have no query and address reuse searches send only q', async t => {
  const calls = mock(t, catalog);
  const result = await api.addresses();
  assert.equal(result.units[2].code, '00001');
  assert.equal(calls[0][1], '/seller/logistics/addresses');
  assert.equal('params' in calls[0][3], false);
  assert.equal(calls[0][3].requireSession, true);
  globalThis[transportKey] = async (...args) => { calls.push(args); return { data: { success: true, data: { items: [], allowGoogleFallback: true } } }; };
  await api.addressSearch('Đà Lạt');
  assert.deepEqual(calls[1][3].params, { q: 'Đà Lạt' });
});
test('create and edit send only warehouse fields; address edits explicitly clear stale pin', async t => {
  const calls = mock(t, warehouse), original = warehouseSchema.parse(warehouse);
  await api.save({ ...warehouseDefaults(original), code: 'BAD', sellerId: 'other' });
  assert.equal(calls[0][0], 'POST');
  assert.equal(calls[0][1], '/seller/warehouses');
  assert.equal(calls[0][2].code, undefined);
  assert.equal(calls[0][2].sellerId, undefined);
  await api.save({ ...warehouseDefaults(original), address: { ...original.address, addressLine: '99 Đường B' } }, original);
  assert.equal(calls[1][0], 'PATCH');
  assert.equal(calls[1][2].location, null);
});
test('warehouse stop, restore and default use distinct API operations', async t => {
  const calls = mock(t, warehouse);
  await api.stop('warehouse-1'); await api.restore('warehouse-1'); await api.setDefault('warehouse-1', 'RETURN');
  assert.deepEqual(calls.map(row => [row[0], row[1], row[2]]), [
    ['DELETE', '/seller/warehouses/warehouse-1', undefined],
    ['PATCH', '/seller/warehouses/warehouse-1/status', { status: 'ACTIVE' }],
    ['PATCH', '/seller/warehouses/warehouse-1/default', { purpose: 'RETURN' }],
  ]);
  assert.ok(calls.every(row => row[3].requireSession === true));
});
test('fulfillment retains intervals and strips holidays/timezone from writes', async t => {
  const calls = mock(t, warehouse);
  await api.fulfillment('warehouse-1', { ...warehouse.fulfillment, timezone: 'UTC', holidays: [{ date: '2027-01-01' }] });
  assert.deepEqual(calls[0][2], { preparationMinutes: 30, workingHours: warehouse.fulfillment.workingHours });
});
test('shipping writes send one final intent and never Admin rate/provider fields', async t => {
  const calls = mock(t, template);
  await api.shipping('warehouse-1', { kind: 'service', serviceId: 'service-1', enabled: true, rate: 100, provider: 'OTHER' }, 2);
  assert.deepEqual(calls[0][2], { expectedVersion: 2, change: { kind: 'service', serviceId: 'service-1', enabled: true } });
});
test('estimate accepts empty options with unavailable reasons without inventing delivery', async t => {
  const calls = mock(t, { previewOnly: true, options: [], unavailable: [{ code: 'NO_TEMPLATE', message: 'Chưa cấu hình' }] });
  const result = await api.estimate('warehouse-1', { weight: 1.2, weightUnit: 'kg', quantity: 2, codEnabled: false });
  assert.equal(calls[0][2].package.weightGrams, 1200);
  assert.equal(result.options.length, 0);
  assert.equal(result.unavailable[0].code, 'NO_TEMPLATE');
});
test('failed envelopes and malformed success bodies are rejected, not turned into empty lists', async t => {
  assert.throws(() => parseLogisticsResponse(warehouseSchema, { success: false, data: warehouse }));
  assert.throws(() => parseLogisticsResponse(warehouseSchema, { success: true, data: {} }));
  mock(t, warehouse);
  globalThis[transportKey] = async () => ({ status: 200, data: {} });
  await assert.rejects(api.stop('warehouse-1'));
});

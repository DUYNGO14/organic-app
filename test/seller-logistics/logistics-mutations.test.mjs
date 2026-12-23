import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { template, warehouse } from './fixtures.mjs';

const transport = Symbol.for('adigo.test.logistics-mutations');
const access = Symbol.for('adigo.test.logistics-access');
const errorUrl = new URL('./test-api-errors', import.meta.url).href;
globalThis[access] = { userId: 'seller-a', active: true };
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === '@/lib/api-error') return { url: errorUrl, shortCircuit: true };
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url === errorUrl) return { format: 'module', shortCircuit: true, source: 'export const getApiErrorCode = error => error?.response?.data?.error?.code;' };
    if (url.endsWith('/seller-errors.ts')) return { format: 'module', shortCircuit: true, source: 'export const getSellerErrorMessage = (error, fallback) => error?.message || fallback;' };
    if (url.endsWith('/logistics/hooks/use-logistics.ts')) return { format: 'module', shortCircuit: true, source: `export const useLogisticsAccess = () => globalThis[Symbol.for('adigo.test.logistics-access')];` };
    if (!url.endsWith('/logistics/api/seller-logistics.api.ts')) return next(url, context);
    return { format: 'module', shortCircuit: true, source: `export const sellerLogisticsApi = new Proxy({}, { get: (_, name) => (...args) => globalThis[Symbol.for('adigo.test.logistics-mutations')](name, ...args) });` };
  },
});
const { useShippingChange, useWarehouseMutation } = await import('../../src/features/seller/logistics/hooks/use-logistics-mutations.ts');
const { logisticsKeys: keys } = await import('../../src/features/seller/logistics/hooks/logistics.keys.ts');
const { logisticsErrorCode, logisticsError, shouldRetryLogistics } = await import('../../src/features/seller/logistics/utils/logistics-errors.ts');
const apiError = code => Object.assign(new Error(code), { isAxiosError: true, response: { data: { errorCode: code } } });

function setup(t, hook) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  let mutation;
  function Probe() { mutation = hook(); return null; }
  renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Probe)));
  t.after(() => { client.clear(); delete globalThis[transport]; globalThis[access] = { userId: 'seller-a', active: true }; });
  return { client, mutation };
}
test('template conflict reloads config/templates and replays the exact intent only once', async t => {
  const { client, mutation } = setup(t, () => useShippingChange('warehouse-1')), calls = [];
  client.setQueryData(keys.templates('seller-a'), [template]);
  client.setQueryData(['seller', 'products', 'seller-a', 'shipping'], {});
  let writes = 0;
  globalThis[transport] = async (method, ...args) => {
    calls.push([method, ...args]);
    if (method === 'shipping') { if (++writes === 1) throw apiError('TEMPLATE_VERSION_CONFLICT'); return { ...template, version: 4 }; }
    if (method === 'templates') return [{ ...template, version: 3 }];
    if (method === 'config') return { services: [] };
  };
  const change = { kind: 'pickup', enabled: false };
  await mutation.mutateAsync(change);
  assert.deepEqual(calls.filter(row => row[0] === 'shipping'), [
    ['shipping', 'warehouse-1', change, 2], ['shipping', 'warehouse-1', change, 3],
  ]);
  assert.equal(client.getQueryData(keys.templates('seller-a'))[0].version, 4);
  assert.equal(client.getQueryState(['seller', 'products', 'seller-a', 'shipping']).isInvalidated, true);
});
test('persistent conflict stops after a single replay and preserves previous config', async t => {
  const { client, mutation } = setup(t, () => useShippingChange('warehouse-1'));
  client.setQueryData(keys.templates('seller-a'), [template]);
  let writes = 0;
  globalThis[transport] = async method => {
    if (method === 'shipping') { writes++; throw apiError('TEMPLATE_VERSION_CONFLICT'); }
    return method === 'templates' ? [template] : { services: [] };
  };
  await assert.rejects(mutation.mutateAsync({ kind: 'pickup', enabled: false }));
  assert.equal(writes, 2);
  assert.deepEqual(client.getQueryData(keys.templates('seller-a')), [template]);
});
test('validation failure is never replayed and does not optimistically change selections', async t => {
  const { client, mutation } = setup(t, () => useShippingChange('warehouse-1'));
  client.setQueryData(keys.templates('seller-a'), [template]);
  let calls = 0;
  globalThis[transport] = async () => { calls++; throw apiError('LOGISTICS_CONFIGURATION_INVALID'); };
  await assert.rejects(mutation.mutateAsync({ kind: 'pickup', enabled: false }));
  assert.equal(calls, 1);
  assert.deepEqual(client.getQueryData(keys.templates('seller-a')), [template]);
});
test('warehouse changes invalidate affected account data while retaining cached address catalog', async t => {
  const { client, mutation } = setup(t, useWarehouseMutation);
  const products = ['seller', 'products', 'seller-a', 'list'];
  for (const key of [keys.warehouses('seller-a'), keys.addresses('seller-a'), keys.templates('seller-a'), keys.warehouses('seller-b'), products]) client.setQueryData(key, []);
  globalThis[transport] = async () => ({ ...warehouse, id: 'warehouse-1' });
  await mutation.mutateAsync({ kind: 'restore', id: 'warehouse-1' });
  assert.equal(client.getQueryState(keys.warehouses('seller-a')).isInvalidated, true);
  assert.equal(client.getQueryState(keys.templates('seller-a')).isInvalidated, true);
  assert.equal(client.getQueryState(products).isInvalidated, true);
  assert.equal(client.getQueryState(keys.addresses('seller-a')).isInvalidated, false);
  assert.equal(client.getQueryState(keys.warehouses('seller-b')).isInvalidated, false);
});
test('inactive sellers cannot send warehouse or shipping mutations', async t => {
  globalThis[access] = { userId: 'seller-a', active: false };
  const { mutation } = setup(t, useWarehouseMutation);
  let calls = 0;
  globalThis[transport] = async () => { calls++; };
  await assert.rejects(mutation.mutateAsync({ kind: 'stop', id: 'warehouse-1' }));
  const shipping = setup(t, () => useShippingChange('warehouse-1'));
  await assert.rejects(shipping.mutation.mutateAsync({ kind: 'pickup', enabled: true }));
  assert.equal(calls, 0);
});
test('logistics errors support top-level codes and explain missing map capability', () => {
  assert.equal(logisticsErrorCode(apiError('WAREHOUSE_PIN_REQUIRED')), 'WAREHOUSE_PIN_REQUIRED');
  assert.match(logisticsError(apiError('WAREHOUSE_PIN_REQUIRED')), /chưa hỗ trợ ghim/);
});
test('queries do not retry authorization, conflict or validation errors and limit transient retries', () => {
  for (const status of [401, 403, 404, 409, 422]) {
    assert.equal(shouldRetryLogistics(0, Object.assign(new Error('HTTP'), { isAxiosError: true, response: { status } })), false);
  }
  assert.equal(shouldRetryLogistics(0, new Error('Network')), true);
  assert.equal(shouldRetryLogistics(1, new Error('Network')), false);
});

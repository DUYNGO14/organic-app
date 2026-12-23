import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const transport = Symbol.for('adigo.test.logistics-queries'), user = Symbol.for('adigo.test.logistics-query-user');
const authUrl = new URL('./query-auth', import.meta.url).href;
const debounceUrl = new URL('./query-debounce', import.meta.url).href;
globalThis[user] = 'seller-a';
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === '@/features/auth') return { url: authUrl, shortCircuit: true };
    if (specifier === '@/hooks/use-debounce') return { url: debounceUrl, shortCircuit: true };
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url === authUrl) return { format: 'module', shortCircuit: true, source: `export const useAuthStore = selector => selector({ session: { userId: globalThis[Symbol.for('adigo.test.logistics-query-user')] } });` };
    if (url === debounceUrl) return { format: 'module', shortCircuit: true, source: 'export const useDebounce = value => value;' };
    if (url.endsWith('/application/hooks/use-seller-status.ts')) return { format: 'module', shortCircuit: true, source: `export const useSellerStatus = () => ({ data: { seller: { status: 'ACTIVE' } } });` };
    if (url.endsWith('/logistics/utils/logistics-errors.ts')) return { format: 'module', shortCircuit: true, source: 'export const shouldRetryLogistics = () => false;' };
    if (!url.endsWith('/logistics/api/seller-logistics.api.ts')) return next(url, context);
    return { format: 'module', shortCircuit: true, source: `export const sellerLogisticsApi = new Proxy({}, { get: (_, name) => (...args) => globalThis[Symbol.for('adigo.test.logistics-queries')](name, ...args) });` };
  },
});
const { useWarehouses, useWarehouseAddresses, useWarehouseAddressSearch } = await import('../../src/features/seller/logistics/hooks/use-logistics.ts');
const { logisticsKeys: keys } = await import('../../src/features/seller/logistics/hooks/logistics.keys.ts');

function mount(t, hook) {
  const client = new QueryClient();
  let query;
  function Probe() { query = hook(); return null; }
  renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Probe)));
  t.after(() => { client.clear(); delete globalThis[transport]; globalThis[user] = 'seller-a'; });
  return { client, query };
}
test('pull refresh replaces old warehouse rows; failed refresh preserves the last good response', async t => {
  const { client, query } = mount(t, useWarehouses);
  let response = [{ id: 'old', name: 'Kho cũ' }], fail = false;
  globalThis[transport] = async method => { assert.equal(method, 'warehouses'); if (fail) throw new Error('Network'); return response; };
  await query.refetch();
  response = [{ id: 'new', name: 'Kho mới' }];
  await query.refetch();
  assert.deepEqual(client.getQueryData(keys.warehouses('seller-a')), response);
  fail = true;
  await query.refetch();
  assert.deepEqual(client.getQueryData(keys.warehouses('seller-a')), response);
});
test('an empty list can be refreshed to show a newly created warehouse', async t => {
  const { client, query } = mount(t, useWarehouses);
  let response = [];
  globalThis[transport] = async () => response;
  await query.refetch();
  response = [{ id: 'new', name: 'Kho mới' }];
  await query.refetch();
  assert.deepEqual(client.getQueryData(keys.warehouses('seller-a')), response);
});
test('address queries are account scoped, cached and disabled for a missing session', t => {
  const first = mount(t, useWarehouseAddresses);
  const options = first.client.getQueryCache().find({ queryKey: keys.addresses('seller-a') }).options;
  assert.equal(options.enabled, true);
  assert.equal(options.staleTime, 1800000);
  globalThis[user] = '';
  const guest = mount(t, useWarehouseAddresses);
  assert.equal(guest.client.getQueryCache().find({ queryKey: keys.addresses('') }).options.enabled, false);
  assert.notDeepEqual(keys.addresses('seller-a'), keys.addresses('seller-b'));
});
test('address reuse does not request empty, too short or oversized search terms', t => {
  for (const search of ['', 'ab', 'a'.repeat(201)]) {
    const { client } = mount(t, () => useWarehouseAddressSearch(search));
    assert.equal(client.getQueryCache().find({ queryKey: keys.addressSearch('seller-a', search) }).options.enabled, false);
  }
});

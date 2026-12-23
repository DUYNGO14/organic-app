import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const transport = Symbol.for('adigo.test.product-inventory');
const feedback = Symbol.for('adigo.test.inventory-feedback');
registerHooks({
resolve(specifier, context, next) {
  if (specifier === 'react-native-toast-message') return { url: 'data:text/javascript,export default {show(value){globalThis[Symbol.for("adigo.test.inventory-feedback")]?.push(value)}}', shortCircuit: true };
  return next(specifier, context);
},
load(url, context, next) {
  if (!url.endsWith('/api/seller-products.api.ts')) return next(url, context);
  return { format: 'module', shortCircuit: true,
    source: `export const sellerProductsApi = { inventory: (...args) => globalThis[Symbol.for('adigo.test.product-inventory')](...args) };` };
} });
const { useProductInventory } = await import('../../src/features/seller/products/hooks/use-product-inventory.ts');

test('inventory mutation preserves request versions and invalidates product queries after success', async t => {
  const client = new QueryClient(), calls = [];
  globalThis[feedback] = [];
  t.after(() => { client.clear(); delete globalThis[transport]; delete globalThis[feedback]; });
  let mutation;
  function Probe() { mutation = useProductInventory(); return null; }
  renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Probe)));
  const key = ['seller', 'products', 'user', 'product'];
  client.setQueryData(key, { version: 1 });
  globalThis[transport] = async (...args) => { calls.push(args); return { version: 2 }; };
  const items = [{ skuId: 'whole', onHand: 8, expectedVersion: 3 }];
  assert.deepEqual(await mutation.mutateAsync({ id: 'product', version: 1, items }), { version: 2 });
  assert.deepEqual(calls, [['product', 1, items]]);
  assert.equal(client.getQueryState(key).isInvalidated, true);
  assert.deepEqual(globalThis[feedback], [{ type: 'success', text1: 'Đã cập nhật tồn kho' }]);
});

test('inventory failure is returned to the screen without retry or cache invalidation', async t => {
  const client = new QueryClient(), failure = new Error('VERSION_CONFLICT');
  globalThis[feedback] = [];
  t.after(() => { client.clear(); delete globalThis[transport]; delete globalThis[feedback]; });
  let mutation, calls = 0;
  function Probe() { mutation = useProductInventory(); return null; }
  renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Probe)));
  const key = ['seller', 'products', 'user', 'product'];
  client.setQueryData(key, { version: 1 });
  globalThis[transport] = async () => { calls++; throw failure; };
  await assert.rejects(mutation.mutateAsync({ id: 'product', version: 1, items: [] }), error => error === failure);
  assert.equal(calls, 1);
  assert.equal(client.getQueryState(key).isInvalidated, false);
  assert.deepEqual(globalThis[feedback], []);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { newProductDraft } from '../../src/features/seller/products/utils/product-draft.ts';

const transport = Symbol.for('adigo.test.duplicate-request');
const httpUrl = new URL('./duplicate-http', import.meta.url).href;
const authUrl = new URL('./duplicate-auth', import.meta.url).href;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === '@/lib/axios') return { url: httpUrl, shortCircuit: true };
    if (specifier === '@/features/auth') return { url: authUrl, shortCircuit: true };
    if (specifier === 'react-native-toast-message') return { url: 'data:text/javascript,export default {show(){}}', shortCircuit: true };
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url === httpUrl) return { format: 'module', shortCircuit: true, source: `export default { post: (...args) => globalThis[Symbol.for('adigo.test.duplicate-request')](...args) };` };
    if (url === authUrl) return { format: 'module', shortCircuit: true, source: `export const useAuthStore = selector => selector({session: {userId: 'seller-a'}});` };
    if (url.endsWith('/api/seller-products.api.ts')) return { format: 'module', shortCircuit: true, source: `export { productLifecycleApi as sellerProductsApi } from './product-lifecycle.api.ts';` };
    return next(url, context);
  },
});
const { productLifecycleApi } = await import('../../src/features/seller/products/api/product-lifecycle.api.ts');
const { useDuplicateSellerProduct } = await import('../../src/features/seller/products/hooks/use-seller-products.ts');
const response = () => ({ data: { success: true, data: {
  id: 'copy', version: 0, moderationStatus: 'DRAFT', saleStatus: 'INACTIVE', workingRevision: newProductDraft('chicken'),
} } });

test('duplicate sends the documented idempotencyKey body with session auth and no expectedVersion', async t => {
  const calls = [];
  t.after(() => { delete globalThis[transport]; });
  globalThis[transport] = async (...args) => { calls.push(args); return response(); };
  assert.equal((await productLifecycleApi.duplicate('source', 'stable-key')).id, 'copy');
  assert.deepEqual(calls[0], ['/seller/products/source/duplicate', { idempotencyKey: 'stable-key' }, { requireSession: true }]);
});
test('ordinary duplicate retries keep the key after a lost response and use a new key after success', async t => {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: 3 } } }), calls = [];
  t.after(() => { client.clear(); delete globalThis[transport]; });
  let mutation;
  function Probe() { mutation = useDuplicateSellerProduct(); return null; }
  renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Probe)));
  globalThis[transport] = async (...args) => { calls.push(args); if (calls.length === 1) throw new Error('response lost'); return response(); };
  await assert.rejects(mutation.mutateAsync({ id: 'source' }));
  assert.equal(calls.length, 1);
  await mutation.mutateAsync({ id: 'source' });
  assert.deepEqual(calls[0], calls[1]);
  await mutation.mutateAsync({ id: 'source' });
  assert.notEqual(calls[1][1].idempotencyKey, calls[2][1].idempotencyKey);
});

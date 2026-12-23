import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { create } from 'zustand';

const key = Symbol.for('adigo.test.seller-demo-auth');
const auth = create(() => ({ session: { userId: 'seller-a' } }));
globalThis[key] = auth;
registerHooks({ resolve(specifier, context, next) {
  if (specifier === '@/features/auth') return { url: `data:text/javascript,${encodeURIComponent("export const useAuthStore=globalThis[Symbol.for('adigo.test.seller-demo-auth')];")}`, shortCircuit: true };
  return next(specifier, context);
} });
const { useSellerDemoOrders } = await import('../../src/features/seller/orders/store/seller-demo.store.ts');

test('all screens share one immutable demo update, with duplicate transition protection', () => {
  const original = useSellerDemoOrders.getState().orders;
  const pending = original.find(order => order.status === 'pending');
  assert.equal(useSellerDemoOrders.getState().update(pending.id, 'confirm'), true);
  assert.equal(useSellerDemoOrders.getState().orders.find(order => order.id === pending.id).status, 'preparing');
  const updated = useSellerDemoOrders.getState().orders;
  assert.equal(useSellerDemoOrders.getState().update(pending.id, 'confirm'), false);
  assert.equal(useSellerDemoOrders.getState().orders, updated);
  assert.equal(original.find(order => order.id === pending.id).status, 'pending');
});

test('logout clears sample data and switching account reseeds without the previous mutations', () => {
  auth.setState({ session: null });
  assert.deepEqual(useSellerDemoOrders.getState().orders, []);
  assert.equal(useSellerDemoOrders.getState().update('AD-M00001', 'confirm'), false);
  auth.setState({ session: { userId: 'seller-b' } });
  assert.equal(useSellerDemoOrders.getState().ownerId, 'seller-b');
  assert.equal(useSellerDemoOrders.getState().orders.find(order => order.id === 'AD-M00001').status, 'pending');
  const original = useSellerDemoOrders.getState().orders;
  auth.setState({ session: { userId: 'seller-b', accessToken: 'refreshed' } });
  assert.equal(useSellerDemoOrders.getState().orders, original);
  auth.setState({ session: { userId: 'seller-a' } });
  assert.notEqual(useSellerDemoOrders.getState().orders, original);
});

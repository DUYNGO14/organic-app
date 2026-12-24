import assert from 'node:assert/strict';
import test from 'node:test';
import { useCartStore } from '../../src/features/cart/store/cart.store.ts';
import { marketplaceProducts } from './fixtures.mjs';
import { useDemoOrderStore } from '../../src/features/marketplace/store/demo-orders.store.ts';

const first = marketplaceProducts[0], second = marketplaceProducts.find(p => p.shopId === 'thien-thao');
const address = { name: 'Khách thử', phone: '912345678', address: 'Địa chỉ thử' };
test('cart store enforces stock, selection, SKU replacement and reset', () => {
  const cart = useCartStore.getState(); cart.reset();
  assert.equal(cart.addProduct(first, first.skus[0], 2), true);
  assert.equal(cart.addProduct(first, first.skus[0], 999), false);
  cart.setQuantity(useCartStore.getState().lines[0].id, 999);
  assert.equal(useCartStore.getState().lines[0].quantity, 2);
  const out = marketplaceProducts.find(p => p.skus.every(s => s.stock === 0));
  assert.equal(cart.addProduct(out, out.skus[0], 1), false);
  cart.setAllSelected(true);
  assert.equal(useCartStore.getState().lines[0].selected, true);
  assert.equal(cart.changeSku(useCartStore.getState().lines[0].id, first.skus[1].id), true);
  assert.equal(useCartStore.getState().lines[0].pack.id, first.skus[1].id);
  cart.reset(); assert.equal(useCartStore.getState().lines.length, 0);
});
test('demo checkout splits orders, is idempotent and removes only purchased lines', () => {
  const cart = useCartStore.getState(); cart.reset(); useDemoOrderStore.getState().reset();
  cart.addProduct(first, first.skus[0], 1); cart.addProduct(second, second.skus[0], 1);
  const lines = useCartStore.getState().lines;
  const later = marketplaceProducts.find(p => p.shopId === 'bep-viet');
  cart.addProduct(later, later.skus[0], 1);
  useDemoOrderStore.getState().startCheckout(lines, true);
  const orders = useDemoOrderStore.getState().placeOrder(address, {}, true);
  assert.equal(orders.length, 2);
  assert.deepEqual(useDemoOrderStore.getState().placeOrder(address, {}, true), orders);
  assert.equal(useDemoOrderStore.getState().orders.length, 2);
  assert.equal(useCartStore.getState().lines.length, 1);
  assert.equal(useCartStore.getState().lines[0].product.id, later.id);
});
test('changing a cart quantity during checkout rejects its outdated draft', () => {
  const cart = useCartStore.getState(); cart.reset(); useDemoOrderStore.getState().reset();
  cart.addProduct(first, first.skus[0], 1);
  useDemoOrderStore.getState().startCheckout(useCartStore.getState().lines, true);
  cart.setQuantity(useCartStore.getState().lines[0].id, 2);
  assert.equal(useDemoOrderStore.getState().placeOrder(address, {}, false), null);
  assert.equal(useDemoOrderStore.getState().orders.length, 0);
  assert.equal(useCartStore.getState().lines[0].quantity, 2);
});
test('buy now does not change cart and a missing address cannot submit', () => {
  const cart = useCartStore.getState(); cart.reset(); useDemoOrderStore.getState().reset();
  cart.addProduct(first, first.skus[0], 1);
  const before = useCartStore.getState().lines;
  useDemoOrderStore.getState().startCheckout(before, false);
  assert.equal(useDemoOrderStore.getState().placeOrder(null, {}, false), null);
  assert.ok(useDemoOrderStore.getState().placeOrder(address, {}, false));
  assert.deepEqual(useCartStore.getState().lines, before);
  useDemoOrderStore.getState().reset();
  assert.equal(useDemoOrderStore.getState().orders.length, 0);
  assert.equal(useDemoOrderStore.getState().draft, null);
});

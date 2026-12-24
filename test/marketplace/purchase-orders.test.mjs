import assert from 'node:assert/strict';
import test from 'node:test';
import { filterPurchaseOrders, orderSeller } from '../../src/features/orders/utils/purchase-orders.ts';

const order = (id, status, products) => ({ id, status, items: products.map(([name, shopId]) => ({ product: { name, shopId, subtitle: 'Hộp 500g' }, quantity: 1 })) });
const orders = [order('AD-001','awaiting-receipt',[['Cà chua hữu cơ','dalat']]),
  order('AD-002','review',[['Trứng thảo mộc','thien-thao'],['Gạo lứt','bep-viet']])];

test('purchase search combines status with accent-insensitive IDs, product and seller names', () => {
  assert.deepEqual(filterPurchaseOrders(orders,'all','CA CHUA').map(order=>order.id),['AD-001']);
  assert.deepEqual(filterPurchaseOrders(orders,'review','thien thao').map(order=>order.id),['AD-002']);
  assert.deepEqual(filterPurchaseOrders(orders,'all','AD-002 gao').map(order=>order.id),['AD-002']);
  assert.equal(filterPurchaseOrders(orders,'awaiting-receipt','gao').length,0);
  assert.equal(filterPurchaseOrders(orders,'cancelled','').length,0);
});
test('seller presentation links single-shop orders and identifies combined legacy orders', () => {
  assert.equal(orderSeller(orders[0]).shop.id,'dalat');
  assert.equal(orderSeller(orders[1]).shop,undefined);
  assert.equal(orderSeller(orders[1]).name,'2 gian hàng');
});

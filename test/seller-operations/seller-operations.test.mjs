import test from 'node:test';
import assert from 'node:assert/strict';
import { createSellerDemoOrders } from '../../src/features/seller/orders/data/seller-demo-orders.ts';
import { matchesOrderFilter, orderMerchandise, selectSellerOrders, transitionSellerOrder } from '../../src/features/seller/orders/utils/seller-order-model.ts';
import { sellerPeriod, shiftSellerPeriod, previousSellerPeriod, SELLER_DAY } from '../../src/features/seller/analytics/utils/seller-period.ts';
import { revenueChange, sellerRevenue } from '../../src/features/seller/analytics/utils/seller-revenue.ts';

const now = Date.parse('2026-12-23T06:30:00Z');
const orders = createSellerDemoOrders(new Date(now));
test('fixtures are deterministic, have unique IDs and all order states without future events', () => {
  assert.deepEqual(orders, createSellerDemoOrders(new Date(now)));
  assert.equal(new Set(orders.map(order => order.id)).size, orders.length);
  assert.equal(new Set(orders.map(order => order.status)).size, 8);
  assert.ok(orders.every(order => order.history.every(event => Date.parse(event.at) <= now)));
});

test('Vietnam periods cross midnight correctly and weeks start Monday', () => {
  const before = sellerPeriod('day', Date.parse('2026-12-22T16:59:59Z'));
  const after = sellerPeriod('day', Date.parse('2026-12-22T17:00:00Z'));
  assert.equal(before.to, after.from);
  assert.equal(after.from, Date.parse('2026-12-22T17:00:00Z'));
  assert.equal(sellerPeriod('week', now).from, Date.parse('2026-12-20T17:00:00Z'));
  assert.equal(sellerPeriod('day', now).to - sellerPeriod('day', now).from, SELLER_DAY);
});

test('month shifts handle leap years and year boundaries without overflowing days', () => {
  const january = Date.parse('2024-01-31T12:00:00Z');
  const february = sellerPeriod('month', shiftSellerPeriod('month', january, 1));
  assert.equal(february.to - february.from, 29 * SELLER_DAY);
  const december = sellerPeriod('month', shiftSellerPeriod('month', january, -1));
  assert.equal(december.from, Date.parse('2023-11-30T17:00:00Z'));
});

test('previous period comparison uses the same elapsed time for a current day and clamps shorter months', () => {
  const previous = previousSellerPeriod('day', now, now);
  assert.equal(previous.to - previous.from, now - sellerPeriod('day', now).from);
  const march = Date.parse('2026-03-31T12:00:00Z');
  const feb = previousSellerPeriod('month', march, march);
  assert.equal(feb.to, Date.parse('2026-02-28T17:00:00Z'));
  const historical = previousSellerPeriod('month', Date.parse('2026-02-15T12:00:00Z'), now);
  assert.equal(historical.to - historical.from, 31 * SELLER_DAY);
});

test('order filters and accent-insensitive search preserve the completion date cohort', () => {
  assert.equal(orders.filter(order => matchesOrderFilter(order, 'waiting')).length, 2);
  assert.equal(orders.filter(order => matchesOrderFilter(order, 'pending')).length, 1);
  assert.ok(selectSellerOrders(orders, 'all', 'THU HA').every(order => order.customer === 'Khách Thu Hà'));
  const period = sellerPeriod('day', now);
  const cohort = selectSellerOrders(orders, 'all', '', period.from, period.to);
  assert.equal(cohort.length, 3);
  assert.ok(cohort.every(order => order.completedAt));
  assert.deepEqual(selectSellerOrders(orders, 'all', 'no-such-order'), []);
});

test('simulated transitions preserve totals and other orders, and repeated actions add no history', () => {
  const pending = orders.find(order => order.status === 'pending');
  const preparing = transitionSellerOrder(pending, 'confirm', '', new Date(now));
  assert.equal(preparing.status, 'preparing');
  assert.equal(orderMerchandise(preparing), orderMerchandise(pending));
  assert.equal(preparing.history.length, pending.history.length + 1);
  assert.equal(transitionSellerOrder(preparing, 'confirm'), preparing);
  assert.equal(transitionSellerOrder(preparing, 'cancel', '  '), preparing);
  assert.equal(transitionSellerOrder(preparing, 'ready', '', new Date(now)).status, 'ready');
  const cancelled = transitionSellerOrder(preparing, 'cancel', 'Hết hàng', new Date(now));
  assert.equal(cancelled.status, 'cancelled');
  assert.match(cancelled.history.at(-1).label, /Hết hàng/);
  assert.equal(pending.status, 'pending');
});

test('revenue, chart buckets, product rankings and linked orders agree; shipping and refunds are separate', () => {
  const period = sellerPeriod('month', now), result = sellerRevenue(orders, period);
  assert.equal(result.revenue, result.points.reduce((sum, point) => sum + point.value, 0));
  assert.equal(result.count, result.points.reduce((sum, point) => sum + point.orderCount, 0));
  assert.equal(result.revenue, result.orders.reduce((sum, order) => sum + orderMerchandise(order), 0));
  assert.ok(Math.abs(result.revenue - result.products.reduce((sum, product) => sum + product.revenue, 0)) < 0.001);
  for (const point of result.points) {
    assert.equal(selectSellerOrders(orders, 'all', '', point.from, point.to).length, point.orderCount);
  }
  assert.ok(result.refunds > 0);
  assert.equal(sellerRevenue(orders, sellerPeriod('day', now), true).points.length, 24);
});

test('empty periods and zero comparisons stay finite and do not invent percentage growth', () => {
  const result = sellerRevenue([], sellerPeriod('week', now));
  assert.equal(result.revenue, 0); assert.equal(result.average, 0); assert.equal(result.count, 0);
  assert.equal(revenueChange(100, 0), '—'); assert.equal(revenueChange(0, 0), '—');
  assert.equal(revenueChange(150, 100), '+50%');
});

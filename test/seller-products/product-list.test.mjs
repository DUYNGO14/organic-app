import test from 'node:test';
import assert from 'node:assert/strict';
import { InfiniteQueryObserver, QueryClient } from '@tanstack/react-query';
import { sellerProductListOptions } from '../../src/features/seller/products/hooks/seller-product-list.options.ts';
import { sellerProductKeys } from '../../src/features/seller/products/hooks/seller-products.keys.ts';
import { sellerProductBadge, sellerProductPrice, uniqueSellerProducts } from '../../src/features/seller/products/utils/product-list.ts';

test('refresh fetches new API pages with current filters and removes products no longer returned', async t => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  t.after(() => client.clear());
  const calls = [], params = { limit: 1, search: 'gà', moderationStatus: 'DRAFT' };
  let refreshed = false;
  const query = new InfiniteQueryObserver(client, sellerProductListOptions('seller', params, async (request, signal) => {
    calls.push(request);
    assert.ok(signal instanceof AbortSignal);
    return { items: [{ id: refreshed ? 'new' : `old-${request.page}` }], page: request.page, limit: 1, total: refreshed ? 1 : 2 };
  }));
  await query.refetch();
  await query.fetchNextPage();
  assert.deepEqual(query.getCurrentResult().data.pageParams, [1, 2]);
  refreshed = true;
  const result = await query.refetch();
  assert.deepEqual(result.data.pageParams, [1]);
  assert.deepEqual(uniqueSellerProducts(result.data.pages).map(item => item.id), ['new']);
  assert.deepEqual(calls.map(request => request.page), [1, 2, 1]);
  assert.ok(calls.every(request => request.search === 'gà' && request.moderationStatus === 'DRAFT'));
});

test('an empty list can refresh and show a newly created product', async t => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  t.after(() => client.clear());
  let items = [];
  const query = new InfiniteQueryObserver(client, sellerProductListOptions('seller', {}, async () => ({ items, page: 1, limit: 30, total: items.length })));
  assert.equal((await query.refetch()).data.pages[0].items.length, 0);
  items = [{ id: 'new' }];
  assert.equal((await query.refetch()).data.pages[0].items[0].id, 'new');
});

test('failed refresh keeps the previous products available', async t => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  t.after(() => client.clear());
  let fail = false;
  const query = new InfiniteQueryObserver(client, sellerProductListOptions('seller', {}, async () => {
    if (fail) throw new Error('offline');
    return { items: [{ id: 'saved' }], page: 1, limit: 30, total: 1 };
  }));
  await query.refetch(); fail = true;
  const result = await query.refetch();
  assert.equal(result.isRefetchError, true);
  assert.equal(result.data.pages[0].items[0].id, 'saved');
});

test('infinite list cache is isolated from ordinary list queries, users and filters', () => {
  const params = { limit: 30 };
  const key = sellerProductKeys.infiniteList('a', params);
  assert.notDeepEqual(key, sellerProductKeys.list('a', params));
  assert.notDeepEqual(key, sellerProductKeys.infiniteList('b', params));
  assert.notDeepEqual(key, sellerProductKeys.infiniteList('a', { ...params, search: 'gà' }));
});

test('overlapping pages do not duplicate rows or overwrite fresher first-page data', () => {
  const products = uniqueSellerProducts([{ items: [{ id: 'a', name: 'new' }] }, { items: [{ id: 'a', name: 'old' }, { id: 'b' }] }]);
  assert.deepEqual(products.map(item => item.id), ['a', 'b']); assert.equal(products[0].name, 'new');
});

test('cards display actual price ranges and distinguish moderation from sale status', () => {
  assert.equal(sellerProductPrice({}), 'Chưa nhập giá');
  assert.equal(sellerProductPrice({ priceMin: 150000 }), '150.000 đ');
  assert.equal(sellerProductPrice({ priceMin: 150000, priceMax: 290000 }), '150.000 đ – 290.000 đ');
  assert.equal(sellerProductBadge({ moderationStatus: 'DRAFT', saleStatus: 'INACTIVE' }).label, 'Bản nháp');
  assert.equal(sellerProductBadge({ moderationStatus: 'APPROVED', saleStatus: 'ACTIVE' }).label, 'Đang bán');
  assert.equal(sellerProductBadge({ moderationStatus: 'APPROVED', saleStatus: 'PAUSED' }).label, 'Tạm ẩn');
});

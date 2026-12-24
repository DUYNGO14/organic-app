import assert from 'node:assert/strict';
import test from 'node:test';
import { getProductDetailOffers } from '../../src/features/products/utils/product-detail-offers.ts';

const small = { id: 'small', label: 'S', price: 100000, oldPrice: 200000, stock: 3, note: '' };
const large = { id: 'large', label: 'L', price: 250000, stock: 2, note: '' };
const product = { id: 'sample', name: 'Sample', subtitle: '', image: '', origin: '', badge: '',
  price: small.price, oldPrice: small.oldPrice, skus: [small, large],
  promotions: [{ id: 'flash', type: 'flash_sale', label: 'Flash Sale', conditional: false, startsAt: 1000, endsAt: 6000 }] };

test('detail price compares the selected SKU even when the catalog has a price range', () => {
  const offers = getProductDetailOffers(product, small, 2000);
  assert.equal(offers.discount, 50);
  assert.equal(offers.compareAtPrice, small.oldPrice);
  const other = getProductDetailOffers(product, large, 2000);
  assert.equal(other.discount, 0);
  assert.equal(other.compareAtPrice, undefined);
});

test('detail flash countdown uses its absolute deadline and disappears exactly at expiry', () => {
  assert.equal(getProductDetailOffers(product, small, 999).flash, undefined);
  assert.equal(getProductDetailOffers(product, small, 1000).secondsRemaining, 5);
  assert.equal(getProductDetailOffers(product, small, 5999).secondsRemaining, 1);
  const expired = getProductDetailOffers(product, small, 6000);
  assert.equal(expired.flash, undefined);
  assert.equal(expired.secondsRemaining, undefined);
  assert.deepEqual(expired.active, []);
});

test('sold-out selections suppress purchase offers and comparison prices', () => {
  for (const [item, pack] of [[product, { ...small, stock: 0 }], [{ ...product, available: false }, small]]) {
    const offers = getProductDetailOffers(item, pack, 2000);
    assert.equal(offers.available, false);
    assert.equal(offers.discount, 0);
    assert.equal(offers.compareAtPrice, undefined);
    assert.deepEqual(offers.active, []);
  }
});

test('a timed discount cannot leak its reference price outside its validity period', () => {
  const timed = { ...product, promotions: [{ id: 'discount', type: 'discount', label: 'Sale', startsAt: 1000, endsAt: 2000 }] };
  assert.equal(getProductDetailOffers(timed, small, 1000).compareAtPrice, 200000);
  assert.equal(getProductDetailOffers(timed, small, 2000).compareAtPrice, undefined);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { marketplaceProducts } from './fixtures.mjs';
import { matchesSearch } from '../../src/features/products/utils/search-text.ts';
import { resolveProductPack } from '../../src/features/products/utils/purchasable-product.ts';
import { getProductDetailSpec } from '../../src/features/products/api/fixtures/product-detail.data.ts';
import { addLine, changeLineSku, lineId } from '../../src/features/cart/utils/cart-lines.ts';
import { quoteCart } from '../../src/features/marketplace/utils/quote.ts';
import { quoteBuyerCart } from '../../src/features/marketplace/utils/quote-buyer-cart.ts';
import { getCartTotals } from '../../src/features/cart/store/cart-totals.ts';

test('Vietnamese search matches all tokens, case, accents and whitespace', () => {
  assert.equal(matchesSearch('Gà thảo dược Thiên Thảo', '  GA   THAO DUOC '), true);
  assert.equal(matchesSearch('Gà Thiên Thảo', 'gà khôngtồntại'), false);
});
test('legacy adapter preserves images, labels and prices from original detail specs', () => {
  const original = { id: 'kale', name: 'Cải kale', price: 35000, subtitle: '300 g', image: 765, origin: 'Đà Lạt', badge: 'Organic' };
  const pack = getProductDetailSpec(original).packages[0];
  const resolved = resolveProductPack(original, pack);
  assert.equal(resolved.product.image, original.image);
  assert.equal(resolved.sku.label, pack.label);
  assert.equal(resolved.sku.price, pack.price);
  assert.ok(resolved.sku.id);
  assert.equal(resolved.product.shopId, 'dalat');
  const display = { ...original, price: 123456 };
  assert.equal(resolveProductPack(display).sku.price, display.price, 'Quick add keeps the price shown on the original card');
});
test('SKU identity and replacement merge quantities only within the same shop', () => {
  const product = marketplaceProducts[0], [small, large] = product.skus;
  let lines = addLine([], product, small, 2);
  lines = addLine(lines, product, small, 1);
  assert.equal(lines[0].quantity, 3);
  assert.equal(addLine(lines, product, small, 999), null);
  lines = addLine(lines, product, large, 2);
  const changed = changeLineSku(lines, lines[0].id, large.id);
  assert.equal(changed.length, 1); assert.equal(changed[0].quantity, 5);
  assert.notEqual(lineId(product, small), lineId({ ...product, shopId: 'other' }, small));
});
test('quote allocates shop and platform discounts without losing integer currency', () => {
  const [first, second] = marketplaceProducts;
  const lines = [...addLine([], first, first.skus[0], 1), ...addLine([], second, second.skus[0], 1)];
  const quote = quoteCart(lines, { dalat: true }, true);
  assert.equal(quote.groups.length, 2);
  assert.equal(quote.groups.reduce((sum, group) => sum + group.total, 0), quote.total);
  assert.equal(quoteCart([], {}, true).total, 0);
});
test('restored voucher UI and per-shop order totals use the same amount', () => {
  const [first, second] = marketplaceProducts;
  const lines = [...addLine([], first, first.skus[0], 1), ...addLine([], second, second.skus[0], 1)];
  const vouchers = { product: 'ORGANICVIET', shipping: 'FREESHIP' };
  const totals = getCartTotals(lines, vouchers);
  const quote = quoteBuyerCart(lines, vouchers);
  assert.equal(quote.total, totals.total);
  assert.equal(quote.groups.reduce((sum, group) => sum + group.total, 0), totals.total);
  assert.equal(totals.shipping, 55000);
});

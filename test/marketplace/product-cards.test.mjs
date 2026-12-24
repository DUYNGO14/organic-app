import assert from 'node:assert/strict';
import test from 'node:test';
import { productCardSchema } from '../../src/schemas/product-card.schema.ts';
import { toProductCardModel } from '../../src/utils/product-card-model.ts';
import { canCompareProductPrice, isFlashSaleProduct, promotionIsActive, selectProductPromotions } from '../../src/utils/product-card-promotions.ts';
import { marketplaceDemoProducts } from '../../src/features/products/api/fixtures/marketplace-products.data.ts';
import { getProductDetailSpec } from '../../src/features/products/api/fixtures/product-detail.data.ts';
import { resolveProductPack } from '../../src/features/products/utils/purchasable-product.ts';
import { addLine } from '../../src/features/cart/utils/cart-lines.ts';

const source = {
  id: 'test', name: 'Test product', image: '', subtitle: '', origin: '', badge: 'SALE',
  price: 199000, oldPrice: 299000, shopId: 'adigo-tech',
};
const promotion = (id, type, extra = {}) => ({ id, type, label: id, conditional: false, ...extra });

test('adapter separates content from legacy labels and never fabricates proof or statistics', () => {
  const card = toProductCardModel({ ...source, certification: 'Organic' });
  assert.equal(card.image, null);
  assert.equal(card.certification, undefined);
  assert.equal(card.rating, undefined);
  assert.equal(card.soldCount, undefined);
  assert.deepEqual(card.promotions, []);
  assert.equal(card.shopName, 'Studio Tech');
  assert.equal(toProductCardModel({ ...source, image: { uri: '/assets/product.jpg', width: 640, height: 640 } }).image, '/assets/product.jpg');
  assert.equal(selectProductPromotions(card, 100).imageLabel, undefined);
});

test('discount uses the actual comparison price and rounds down without changing the selling price', () => {
  const card = toProductCardModel({ ...source, promotions: [promotion('save', 'voucher')] });
  assert.equal(selectProductPromotions(card, 100).discount, 33);
  assert.equal(card.price, 199000);
  for (const oldPrice of [undefined, 0, 199000, 190000]) {
    assert.equal(selectProductPromotions(toProductCardModel({ ...source, oldPrice }), 100).discount, 0);
  }
});

test('price-from never compares prices from different SKUs, including when the cheapest SKU is sold out', () => {
  const skus = [
    { id: 'small', label: 'S', price: 100000, oldPrice: 500000, stock: 0, note: '' },
    { id: 'medium', label: 'M', price: 200000, oldPrice: 300000, stock: 3, note: '' },
    { id: 'large', label: 'L', price: 250000, stock: 3, note: '' },
  ];
  const card = toProductCardModel({ ...source, skus });
  assert.equal(card.price, 200000);
  assert.equal(card.priceFrom, true);
  assert.equal(toProductCardModel({ ...source, skus, priceFrom: false }).priceFrom, true);
  assert.equal(card.compareAtPrice, undefined);
  assert.equal(selectProductPromotions(card, 100).discount, 0);
  const single = toProductCardModel({ ...source, skus: [skus[1]] });
  assert.equal(single.compareAtPrice, 300000);
});

test('promotion boundaries are inclusive on start, exclusive on end and reject impossible ranges', () => {
  const timed = promotion('limited', 'flash_sale', { startsAt: 100, endsAt: 200 });
  assert.equal(promotionIsActive(timed, 99), false);
  assert.equal(promotionIsActive(timed, 100), true);
  assert.equal(promotionIsActive(timed, 200), false);
  assert.equal(promotionIsActive({ ...timed, startsAt: 200, endsAt: 100 }, 150), false);
});

test('flash-sale collection includes only available products with a currently active flash offer', () => {
  const card = toProductCardModel({ ...source, promotions: [promotion('flash', 'flash_sale', { startsAt: 100, endsAt: 200 })] });
  assert.equal(isFlashSaleProduct(card, 99), false);
  assert.equal(isFlashSaleProduct(card, 100), true);
  assert.equal(isFlashSaleProduct(card, 200), false);
  assert.equal(isFlashSaleProduct({ ...card, available: false }, 150), false);
  assert.equal(isFlashSaleProduct({ ...card, promotions: [promotion('sale', 'discount')] }, 150), false);
});

test('timed direct discounts hide the percentage and comparison price at expiry without inventing a new payable price', () => {
  const card = toProductCardModel({ ...source, promotions: [promotion('timed-price', 'discount', { startsAt: 100, endsAt: 200 })] });
  assert.equal(canCompareProductPrice(card, 99), false);
  assert.equal(selectProductPromotions(card, 100).discount, 33);
  assert.equal(canCompareProductPrice(card, 200), false);
  assert.equal(selectProductPromotions(card, 200).discount, 0);
  assert.equal(card.price, source.price);
});

test('image labels have a stable priority, benefits are deduplicated and limited by kind', () => {
  const promotions = [promotion('new', 'new'), promotion('ship', 'shipping'),
    promotion('campaign', 'campaign'), promotion('flash', 'flash_sale'),
    promotion('voucher-1', 'voucher', { label: 'Voucher đến 10k' }),
    promotion('voucher-2', 'voucher', { label: 'Voucher đến 10k' }), promotion('other', 'voucher')];
  const before = JSON.stringify(promotions);
  const badges = selectProductPromotions(toProductCardModel({ ...source, promotions }), 100);
  assert.equal(badges.imageLabel, 'flash');
  assert.equal(badges.benefits.length, 2);
  assert.deepEqual(badges.benefits.map(item => item.type), ['voucher', 'shipping']);
  assert.equal(JSON.stringify(promotions), before);
});

test('expired and future offers do not appear, and sold-out items hide purchase incentives', () => {
  const promotions = [promotion('expired', 'flash_sale', { endsAt: 100 }), promotion('future', 'campaign', { startsAt: 200 })];
  assert.equal(selectProductPromotions(toProductCardModel({ ...source, promotions }), 150).imageLabel, undefined);
  const soldOut = toProductCardModel({ ...source, available: false, promotions: [promotion('flash', 'flash_sale')] });
  assert.deepEqual(selectProductPromotions(soldOut, 150), { imageLabel: 'Hết hàng', discount: 0, benefits: [] });
});

test('normalized schema rejects invalid money and ratings at the adapter boundary', () => {
  const card = toProductCardModel(source);
  assert.equal(productCardSchema.safeParse({ ...card, price: -1 }).success, false);
  assert.equal(productCardSchema.safeParse({ ...card, price: Infinity }).success, false);
  assert.equal(productCardSchema.safeParse({ ...card, rating: 6 }).success, false);
});

test('every general demo product keeps the same SKU, stock and price through detail and cart', () => {
  for (const product of marketplaceDemoProducts) {
    const detail = getProductDetailSpec(product);
    assert.deepEqual(detail.packages, product.skus);
    assert.deepEqual(detail.nutrition, []);
    assert.equal(detail.harvestTime, '');
    const card = toProductCardModel(product);
    if (!card.available) continue;
    const selected = resolveProductPack(product, detail.packages.find(pack => pack.price === card.price && pack.stock > 0));
    assert.equal(selected.sku.price, card.price);
    assert.equal(addLine([], selected.product, selected.sku, 1)[0].pack.price, card.price);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
import { sellerProductSchema } from '../../src/features/seller/products/schemas/seller-product.schema.ts';
import { draftFromProduct, draftPayload } from '../../src/features/seller/products/utils/product-draft.ts';
import { parseProductResponse } from '../../src/features/seller/products/api/parse-product-response.ts';

const response = () => ({
  id: 'product', version: 2, moderationStatus: 'DRAFT', saleStatus: 'INACTIVE',
  workingRevision: {
    name: 'Gà', categoryId: 'chicken', brand: { id: null, label: 'Nhà vườn', verificationStatus: null }, origin: null,
    schemaSnapshot: null, schemaVersion: null,
    skus: [{ id: 'whole', optionIds: [], active: true, price: 290000, discountPercent: null, sellerSku: null, imageId: null, initialStock: null, shippingOverride: null }],
    shipping: { weight: null, weightUnit: 'kg', lengthCm: null, widthCm: null, heightCm: null, logisticsMode: 'DEFAULT', serviceIds: null, codEnabled: false },
  },
  publishedRevision: null, media: [{ id: 'photo', path: null, purpose: null }],
  inventory: [], review: { reason: null },
});

test('saved draft with null optional fields loads into detail and edit and can be saved again', () => {
  const product = sellerProductSchema.parse(response());
  const draft = draftFromProduct(product), body = draftPayload(draft);
  assert.equal(body.skus[0].price, 290000);
  assert.equal(body.skus[0].initialStock, undefined);
  assert.equal(body.skus[0].imageId, undefined);
  assert.equal(body.skus[0].shippingOverride, undefined);
  assert.equal(body.brand.id, undefined);
  assert.equal(body.shipping.codEnabled, false);
  assert.equal(body.shipping.weight, undefined);
});

test('missing price stays absent and valid serialized numbers are read without accepting invalid values', () => {
  const data = response();
  data.workingRevision.skus[0].price = null;
  data.workingRevision.skus[0].initialStock = '0';
  data.workingRevision.shipping.weight = '0.75';
  const product = sellerProductSchema.parse(data);
  assert.equal(product.workingRevision.skus[0].price, undefined);
  assert.equal(product.workingRevision.skus[0].initialStock, 0);
  assert.equal(product.workingRevision.shipping.weight, 0.75);
  for (const invalid of ['', 'abc', true, {}, []]) {
    data.workingRevision.skus[0].price = invalid;
    assert.equal(sellerProductSchema.safeParse(data).success, false);
  }
});

test('invalid required fields still fail and report the schema path without including product data', () => {
  const schema = z.object({ success: z.literal(true), data: sellerProductSchema });
  const data = response();
  data.workingRevision.skus[0].price = 'secret-invalid-price';
  assert.throws(() => parseProductResponse(schema, { success: true, data }), error => {
    assert.match(error.message, /data\.workingRevision\.skus\.0\.price/);
    assert.ok(!error.message.includes('secret-invalid-price'));
    return true;
  });
  data.workingRevision.skus[0].price = 100;
  data.id = null;
  assert.equal(sellerProductSchema.safeParse(data).success, false);
});

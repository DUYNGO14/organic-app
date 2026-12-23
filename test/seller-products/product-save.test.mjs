import test from 'node:test';
import assert from 'node:assert/strict';
import { createProductSaveSession } from '../../src/features/seller/products/utils/product-save-session.ts';
import { productShippingOptions, validateShippingOptions } from '../../src/features/seller/products/utils/product-logistics.ts';
import { AxiosError } from 'axios';
import { productError } from '../../src/features/seller/products/utils/product-error.ts';
import { draftFromProduct, draftPayload, newProductDraft } from '../../src/features/seller/products/utils/product-draft.ts';
import { applyProductFormSchema } from '../../src/features/seller/products/utils/product-fields.ts';
const product = { id: 'p', version: 7, workingRevision: { ...newProductDraft('chicken'), name: 'Gà', schemaVersion: 'server-v2' }, inventory: [] };

test('opening an existing product and hydrating its schema is not a user edit', async () => {
  const schema = { categoryId: 'chicken', schemaVersion: 'server-v3', fields: [
    { fieldId: 'storage', field: { section: 'ATTRIBUTE', dataType: 'SELECT', options: [{ id: 'cold', label: 'Bảo quản mát', value: 'chilled' }] } },
    { fieldId: 'origin', field: { section: 'ATTRIBUTE', dataType: 'TEXT' } },
  ] };
  const initial = { ...product, workingRevision: { ...product.workingRevision, attributes: [{ fieldId: 'origin', value: 'Huế' }, { fieldId: 'storage', value: 'chilled' }] } };
  const body = draftPayload(applyProductFormSchema(draftFromProduct(initial), schema));
  assert.notDeepEqual(body.attributes, initial.workingRevision.attributes);
  assert.notEqual(body.schemaVersion, initial.workingRevision.schemaVersion);
  const session = createProductSaveSession(initial, schema);
  const unexpected = async () => assert.fail('hydration must not send any request');
  const deps = { create: unexpected, save: unexpected, submit: unexpected, onSaved() {} };
  assert.equal((await session.run(body, false, deps)).status, 'unchanged');
  const writes = [];
  await session.run({ ...body, name: 'Gà hữu cơ' }, false, { ...deps, save: async (_id, input) => { writes.push(input); return { ...initial, version: 8 }; } });
  assert.equal(writes.length, 1);
  assert.equal(writes[0].name, 'Gà hữu cơ');
});

test('submitting with a newer schema persists the required schema before submission', async () => {
  const schema = { categoryId: 'chicken', schemaVersion: 'server-v3', fields: [] };
  const body = draftPayload(applyProductFormSchema(draftFromProduct(product), schema));
  const calls = [], session = createProductSaveSession(product, schema);
  const updated = { ...product, version: 8, workingRevision: { ...product.workingRevision, schemaVersion: 'server-v3' } };
  const result = await session.run(body, true, {
    create: async () => assert.fail('must not create'), onSaved() {},
    save: async () => { calls.push('patch'); return updated; },
    submit: async (_id, version, schemaVersion) => { calls.push([version, schemaVersion]); return updated; },
  });
  assert.equal(result.status, 'submitted');
  assert.deepEqual(calls, ['patch', [8, 'server-v3']]);
});

test('unchanged existing draft skips all writes, submits and cache updates', async () => {
  const session = createProductSaveSession(product);
  const unexpected = async () => assert.fail('unchanged draft must not call the API');
  const deps = { create: unexpected, save: unexpected, submit: unexpected, onSaved: () => assert.fail('no cache change') };
  const body = draftPayload(draftFromProduct(product), product.inventory);
  assert.equal((await session.run(body, false, deps)).status, 'unchanged');
  assert.equal((await session.run({ ...body, name: 'Gà' }, false, deps)).status, 'unchanged');
});

test('unchanged submission calls only submit with the existing version', async () => {
  const session = createProductSaveSession(product), calls = [];
  const unexpected = async () => assert.fail('must not create or patch');
  const result = await session.run(draftPayload(draftFromProduct(product)), true, {
    create: unexpected, save: unexpected, onSaved() {},
    submit: async (...args) => { calls.push(args); return product; },
  });
  assert.equal(result.status, 'submitted');
  assert.deepEqual(calls, [['p', 7, 'server-v2']]);
});

test('normalization ignores property order, server SKU fields and operational inventory', async () => {
  const initial = { ...product, workingRevision: { ...product.workingRevision, skus: [{ id: 'existing', optionIds: [], active: true, price: 100000, initialStock: 10, retailPrice: 100000 }] }, inventory: [{ skuId: 'existing', onHand: 3 }] };
  const session = createProductSaveSession(initial);
  const body = draftPayload(draftFromProduct(initial));
  const reordered = Object.fromEntries(Object.entries(body).reverse());
  const unexpected = async () => assert.fail('normalized unchanged data must not call the API');
  assert.equal((await session.run(reordered, false, { create: unexpected, save: unexpected, submit: unexpected, onSaved() {} })).status, 'unchanged');
});

test('real edits save once; repeats skip PATCH and later edits retain server version', async () => {
  const session = createProductSaveSession(product), calls = [];
  const body = draftPayload(draftFromProduct(product));
  const deps = { create: async () => assert.fail('must not create'), submit: async () => product, onSaved() {},
    save: async (id, input) => { calls.push(input); return { ...product, version: product.version + calls.length }; } };
  assert.equal((await session.run({ ...body, name: 'Gà sạch' }, false, deps)).status, 'saved');
  assert.equal((await session.run({ ...body, name: 'Gà sạch' }, false, deps)).status, 'unchanged');
  await session.run({ ...body, name: 'Gà hữu cơ' }, false, deps);
  assert.deepEqual(calls.map(input => input.expectedVersion), [7, 8]);
});
test('partial success retains saved ID; retry submits with saved version/schema without creating twice', async () => {
  let creates = 0, submits = 0;
  const session = createProductSaveSession();
  const deps = { create: async () => { creates++; return product; }, save: async () => product, onSaved() {}, submit: async (id, version, schema) => {
    assert.deepEqual([id, version, schema], ['p', 7, 'server-v2']); if (!submits++) throw new Error('offline'); return product;
  } };
  assert.equal((await session.run({ name: 'A' }, true, deps)).status, 'saved-submit-failed');
  assert.equal((await session.run({ name: 'A' }, true, deps)).status, 'submitted'); assert.equal(creates, 1);
});
test('lost create response replays original key/payload then applies edited content with PATCH', async () => {
  const requests = []; let updates = 0;
  const deps = { create: async body => { requests.push(body); if (requests.length === 1) throw new Error('lost'); return product; }, save: async (id, body) => { updates++; assert.equal(body.name, 'B'); assert.equal(body.expectedVersion, 7); return product; }, submit: async () => product, onSaved() {} };
  const session = createProductSaveSession(); await assert.rejects(session.run({ name: 'A' }, false, deps));
  await session.run({ name: 'B' }, false, deps); assert.deepEqual(requests[0], requests[1]); assert.equal(updates, 1);
});
test('double tap shares create request; failed create never submits', async () => {
  let count = 0; const session = createProductSaveSession();
  const deps = { create: async () => { count++; throw new Error('lost'); }, save: async () => product, submit: async () => assert.fail('unexpected submit'), onSaved() {} };
  await Promise.allSettled([session.run({}, true, deps), session.run({}, true, deps)]); assert.equal(count, 1);
});
test('missing response schema prevents submit after save', async () => {
  const session = createProductSaveSession();
  const result = await session.run({}, true, { create: async () => ({ ...product, workingRevision: {} }), save: async () => product, submit: async () => assert.fail('unexpected submit'), onSaved() {} });
  assert.equal(result.status, 'saved-submit-failed'); assert.equal(result.product.id, 'p');
});
test('shipping only exposes enabled dispatch services and rejects stale CUSTOM/COD selections', () => {
  const config = { services: [{ id: 's', name: 'Nhanh', code: 'EXPRESS', policy: { rate: { type: 'FIXED' }, codSupported: true } }] };
  const templates = [{ warehouseId: 'w', services: [{ serviceId: 's', enabled: true }] }];
  assert.deepEqual(productShippingOptions(config, templates, [{ id: 'w', purposes: ['DISPATCH'], sellerStatus: 'ACTIVE', adminStatus: 'NORMAL' }]), [{ id: 's', name: 'Nhanh', codSupported: true }]);
  assert.deepEqual(productShippingOptions(config, templates, [{ id: 'w', purposes: ['DISPATCH'], sellerStatus: 'INACTIVE' }]), []);
  assert.deepEqual(validateShippingOptions({ logisticsMode: 'CUSTOM', serviceIds: ['removed'], codEnabled: true }, [], true).map(i => i.fieldPath), ['shipping.serviceIds', 'shipping.codEnabled']);
});
test('version conflict preserves working input and never silently increments expectedVersion', async () => {
  const versions = [], session = createProductSaveSession(product);
  const deps = { create: async () => assert.fail('must not create'), save: async (id, body) => { versions.push(body.expectedVersion); throw { response: { status: 409 } }; }, submit: async () => assert.fail('must not submit'), onSaved() {} };
  await assert.rejects(session.run({ name: 'edited' }, true, deps));
  assert.deepEqual(versions, [7]);
});
test('definite validation rejection allows corrected create payload rather than replaying invalid data', async () => {
  const requests = [], session = createProductSaveSession();
  const deps = { create: async body => { requests.push(body); if (requests.length === 1) throw { response: { status: 422 } }; return product; }, save: async () => product, submit: async () => product, onSaved() {} };
  await assert.rejects(session.run({ name: 'bad' }, false, deps));
  await session.run({ name: 'fixed' }, false, deps);
  assert.equal(requests[1].name, 'fixed'); assert.notEqual(requests[0].idempotencyKey, requests[1].idempotencyKey);
});
test('server errorCode and detailed field issues survive normalization', () => {
  const error = new AxiosError('request failed');
  error.response = { data: { errorCode: 'PRODUCT_VALIDATION_FAILED', details: { errors: [{ fieldPath: 'attributes.f', code: 'REQUIRED', message: 'Nhập xuất xứ' }] } } };
  const parsed = productError(error);
  assert.equal(parsed.code, 'PRODUCT_VALIDATION_FAILED'); assert.equal(parsed.issues[0].fieldPath, 'attributes.f');
});
test('create schema conflict allows reloading schema instead of replaying stale version forever', async () => {
  const session = createProductSaveSession(), requests = [];
  const rejection = new AxiosError('schema changed'); rejection.response = { status: 409, data: { error: { code: 'SCHEMA_CHANGED' } } };
  const deps = { create: async body => { requests.push(body); if (requests.length === 1) throw rejection; return product; }, save: async () => product, submit: async () => product, onSaved() {} };
  await assert.rejects(session.run({ schemaVersion: 'old' }, false, deps));
  await session.run({ schemaVersion: 'new' }, false, deps);
  assert.equal(requests[1].schemaVersion, 'new'); assert.notEqual(requests[0].idempotencyKey, requests[1].idempotencyKey);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { newProductDraft, reconcileSkus, draftPayload } from '../../src/features/seller/products/utils/product-draft.ts';
import { validateProductDraft } from '../../src/features/seller/products/utils/validate-product-draft.ts';
import { productChoices, remapProductFields } from '../../src/features/seller/products/utils/product-fields.ts';
import { descriptionText, textToDescription } from '../../src/features/seller/products/utils/product-html.ts';
const config = { maxNameLength: 255, maxImages: 9, maxAxes: 2, maxSkus: 100 };
const schema = { canCreateProduct: true, hasInputFields: true, fields: [] };
const complete = () => ({ ...newProductDraft('c'), name: 'Gà thảo dược', description: '<p>Gà sạch</p>', mediaIds: ['m'],
  skus: [{ id: 'sku1', optionIds: [], active: true, price: 10000, initialStock: 0 }], shipping: { weight: 1.3, weightUnit: 'kg' } });
const paths = (draft, strict = false, formSchema = schema) => validateProductDraft(draft, formSchema, config, strict).map(i => i.fieldPath);
test('required validation rejects blank product name, description, gallery, price, stock and weight', () => {
  const d = newProductDraft('c');
  for (const path of ['name', 'description', 'mediaIds', 'skus.0.price', 'skus.0.initialStock', 'shipping.weight']) assert.ok(paths(d, true).includes(path), path);
});

test('required validation applies to category, dynamic attributes and compliance on create and update', () => {
  const requiredSchema = { ...schema, categoryId: 'c', fields: [
    { fieldId: 'origin', required: true, field: { dataType: 'TEXT', section: 'ATTRIBUTE', name: 'Nguồn gốc' } },
    { fieldId: 'certificate', group: 'REQUIRED', field: { dataType: 'TEXT', section: 'COMPLIANCE', name: 'Chứng nhận' } },
  ] };
  const d = complete(); d.categoryId = undefined;
  assert.deepEqual(paths(d, true, requiredSchema), ['categoryId', 'attributes.origin', 'compliance.certificate']);
  d.categoryId = 'c'; d.attributes = [{ fieldId: 'origin', value: '   ' }];
  assert.ok(paths(d, true, requiredSchema).includes('attributes.origin'));
  d.attributes[0].value = 'Huế'; d.compliance = [{ fieldId: 'certificate', value: 'Chứng nhận hữu cơ' }];
  assert.deepEqual(paths(d, true, requiredSchema), []);
  delete d.skus[0].initialStock;
  const inventory = [{ skuId: 'sku1' }];
  assert.deepEqual(validateProductDraft(d, requiredSchema, config, true, inventory), []);
  delete d.skus[0].price;
  assert.ok(validateProductDraft(d, requiredSchema, config, true, inventory).some(issue => issue.fieldPath === 'skus.0.price'));
});
test('entered invalid price, stock and discount are rejected even for drafts', () => {
  const d = complete(); d.skus[0].price = 1e12; d.skus[0].discountPercent = 99.99;
  assert.deepEqual(paths(d, true), []);
  d.skus[0].price++; d.skus[0].discountPercent = 100; d.skus[0].initialStock = -1;
  assert.deepEqual(paths(d), ['skus.0.price', 'skus.0.discountPercent', 'skus.0.initialStock']);
});
test('false boolean is valid; markup-only description and impossible dates fail submit', () => {
  const d = complete(), f = { ...schema, fields: [{ fieldId: 'f', required: true, field: { dataType: 'BOOLEAN', section: 'ATTRIBUTE', name: 'Cảnh báo' } }] };
  d.attributes = [{ fieldId: 'f', value: false }]; assert.deepEqual(paths(d, true, f), []);
  d.description = '<p>&nbsp;<br></p>'; assert.ok(paths(d, true, f).includes('description'));
  f.fields[0].field.dataType = 'DATE'; d.attributes[0].value = '2026-02-30'; assert.ok(paths(d, true, f).includes('attributes.f'));
});
test('select suggestions include defaultValue but start with no selection', () => {
  const field = { dataType: 'SELECT', section: 'ATTRIBUTE', options: [{ id: 'id1', label: 'Đông lạnh', value: 'frozen' }], defaultValue: ['frozen', 'Bảo quản mát'] };
  assert.deepEqual(productChoices(field), [{ key: 'id1', label: 'Đông lạnh', value: 'id1' }, { key: 'Bảo quản mát', label: 'Bảo quản mát', value: 'Bảo quản mát' }]);
  assert.deepEqual(remapProductFields([], undefined, { fields: [{ fieldId: 'f', field }] }, 'ATTRIBUTE'), []);
});
test('category remap drops incompatible types and options while retaining compatible values', () => {
  const old = { fields: [{ fieldId: 'x', field: { dataType: 'TEXT' } }] };
  const next = { fields: [{ fieldId: 'x', field: { dataType: 'INTEGER', section: 'ATTRIBUTE' } }, { fieldId: 'y', field: { dataType: 'TEXT', section: 'ATTRIBUTE' } }] };
  assert.deepEqual(remapProductFields([{ fieldId: 'x', value: 'old' }, { fieldId: 'y', value: 'keep' }], old, next, 'ATTRIBUTE'), [{ fieldId: 'y', value: 'keep' }]);
});
test('SKU matrix keeps ID/price through reordering, supports 2x3 and prevents overflow', () => {
  const axes = [{ id: 'a', name: 'Size', options: [{ id: 'x', label: 'X' }, { id: 'y', label: 'Y' }] }];
  const old = [{ id: 'sku-x', optionIds: ['x'], price: 100, active: true }, { id: 'sku-y', optionIds: ['y'], price: 200, active: true }];
  axes[0].options.reverse(); assert.deepEqual(reconcileSkus(axes, old, 100).map(r => [r.id, r.price]), [['sku-y', 200], ['sku-x', 100]]);
  assert.throws(() => reconcileSkus(axes, old, 1));
  axes.push({ id: 'b', name: 'Color', options: [{ id: 'r' }, { id: 'g' }, { id: 'b' }] }); assert.equal(reconcileSkus(axes, [], 100).length, 6);
});
test('payload omits inventory initialStock and warehouse fields; preserves SKU media and override', () => {
  const d = complete(); d.shipping.warehouseId = 'forbidden'; d.skus[0].imageId = 'img'; d.skus[0].shippingOverride = { weight: 2, weightUnit: 'kg' };
  const body = draftPayload(d, [{ skuId: 'sku1' }]);
  assert.equal(body.skus[0].initialStock, undefined); assert.equal(body.shipping.warehouseId, undefined);
  assert.equal(body.skus[0].imageId, 'img'); assert.equal(body.skus[0].shippingOverride.weight, 2); assert.equal(d.skus[0].initialStock, 0);
});
test('description conversion preserves spaces/newlines and escapes literal HTML', () => {
  assert.equal(descriptionText(textToDescription('Gà  \n<đặc biệt> ')), 'Gà  \n<đặc biệt> \n');
});
test('submit requires remaining package dimensions only if any dimension is entered', () => {
  const d = complete(); assert.deepEqual(paths(d, true), []); d.shipping.lengthCm = 1;
  assert.deepEqual(paths(d, true), ['shipping.widthCm', 'shipping.heightCm']);
});
test('description counter limit also validates oversized HTML when saving a draft', () => {
  const d = complete(); d.description = 'a'.repeat(50000); assert.deepEqual(paths(d), []);
  d.description += 'a'; assert.ok(paths(d).includes('description'));
});

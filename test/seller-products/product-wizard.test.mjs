import test from 'node:test';
import assert from 'node:assert/strict';
import { productStepForPath, productStepIssues } from '../../src/features/seller/products/utils/product-steps.ts';
import { parseProductDate } from '../../src/features/seller/products/utils/product-date.ts';
import { newProductDraft } from '../../src/features/seller/products/utils/product-draft.ts';
import { validateProductDraft } from '../../src/features/seller/products/utils/validate-product-draft.ts';
test('validation paths navigate to the correct product step, including SKU package overrides', () => {
  const expected = [['name', 0], ['mediaIds', 0], ['attributes.origin', 1], ['skus.2.price', 2], ['skus.2.shippingOverride.weight', 2], ['variantAxes.0.name', 2], ['compliance.licenseDate', 3], ['shipping.serviceIds', 4]];
  for (const [path, step] of expected) assert.equal(productStepForPath(path), step, path);
});
test('continue requires the current step without blocking on required data from later steps', () => {
  const d = newProductDraft('category'), config = { maxNameLength: 255, maxImages: 9, maxAxes: 2, maxSkus: 100 }, schema = { canCreateProduct: true, hasInputFields: true, fields: [] };
  d.skus[0].price = -1;
  const errors = validateProductDraft(d, schema, config, true);
  assert.deepEqual(productStepIssues(errors, 0).map(issue => issue.fieldPath), ['name', 'description', 'mediaIds']);
  assert.equal(productStepIssues(errors, 2)[0].fieldPath, 'skus.0.price');
  d.name = 'Gà'; d.description = '<p>Gà sạch</p>'; d.mediaIds = ['cover'];
  assert.deepEqual(productStepIssues(validateProductDraft(d, schema, config, true), 0), []);
  assert.ok(productStepIssues(validateProductDraft(d, schema, config, true), 4).some(issue => issue.fieldPath === 'shipping.weight'));
});

test('forward navigation rechecks required fields in previously visited steps', () => {
  const errors = [{ fieldPath: 'name' }, { fieldPath: 'attributes.origin' }, { fieldPath: 'skus.0.price' }, { fieldPath: 'shipping.weight' }];
  assert.deepEqual(productStepIssues(errors, 2, true).map(issue => issue.fieldPath), ['name', 'attributes.origin', 'skus.0.price']);
});
test('calendar parsing keeps the local day and accepts future dates independently of profile age limits', () => {
  for (const value of ['1990-01-01', '2024-02-29', '2035-12-31']) {
    const date = parseProductDate(value), [y, m, d] = value.split('-').map(Number);
    assert.ok(date); assert.equal(date.getFullYear(), y); assert.equal(date.getMonth(), m - 1); assert.equal(date.getDate(), d);
  }
  for (const value of ['2026-02-30', '2026-13-01', 'invalid', '', undefined]) assert.equal(parseProductDate(value), null);
});

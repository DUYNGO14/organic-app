import test from 'node:test';
import assert from 'node:assert/strict';
import { newProductDraft } from '../../src/features/seller/products/utils/product-draft.ts';
import { validateProductDraft } from '../../src/features/seller/products/utils/validate-product-draft.ts';
import { snapshotProductIssues, refreshProductIssues } from '../../src/features/seller/products/utils/product-validation-feedback.ts';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFormControl } from 'react-hook-form';
import { useProductValidationFeedback } from '../../src/features/seller/products/hooks/use-product-validation-feedback.ts';

const config = { maxNameLength: 20, maxImages: 9, maxAxes: 2, maxSkus: 100 };
const schema = { categoryId: 'c', canCreateProduct: true, hasInputFields: true, fields: [
  { fieldId: 'origin', required: true, field: { section: 'ATTRIBUTE', dataType: 'TEXT', name: 'Nguồn gốc' } },
  { fieldId: 'verified', required: true, field: { section: 'COMPLIANCE', dataType: 'BOOLEAN', name: 'Kiểm định' } },
] };
const validate = draft => validateProductDraft(draft, schema, config, true);
const paths = issues => issues.map(issue => issue.fieldPath);

test('typing a valid name clears its error immediately without exposing unreported errors', () => {
  const draft = newProductDraft('c');
  const snapshots = snapshotProductIssues(validate(draft).filter(issue => issue.fieldPath === 'name'), draft);
  draft.name = 'Gà hữu cơ';
  assert.deepEqual(refreshProductIssues(snapshots, draft, validate(draft)), []);
  assert.deepEqual(refreshProductIssues([], draft, validate(draft)), []);
  draft.name = '   ';
  assert.deepEqual(paths(refreshProductIssues(snapshots, draft, validate(draft))), ['name']);
  draft.name = 'G'.repeat(21);
  assert.deepEqual(paths(refreshProductIssues(snapshots, draft, validate(draft))), ['name']);
});

test('description, gallery, dynamic fields, SKU values and shipping clear independently as corrected', () => {
  const draft = newProductDraft('c');
  const snapshots = snapshotProductIssues(validate(draft), draft);
  draft.name = 'Gà hữu cơ';
  draft.description = '<p><br></p>';
  let remaining = paths(refreshProductIssues(snapshots, draft, validate(draft)));
  assert.ok(!remaining.includes('name'));
  assert.ok(remaining.includes('description'));
  draft.description = '<p>Gà sạch</p>';
  draft.mediaIds = ['photo'];
  draft.attributes = [{ fieldId: 'origin', value: 'Huế' }];
  draft.compliance = [{ fieldId: 'verified', value: false }];
  draft.skus[0].price = -1;
  draft.skus[0].initialStock = 0;
  draft.shipping.weight = 1;
  remaining = paths(refreshProductIssues(snapshots, draft, validate(draft)));
  assert.deepEqual(remaining, ['skus.0.price']);
  draft.skus[0].price = 100000;
  assert.deepEqual(refreshProductIssues(snapshots, draft, validate(draft)), []);
});

test('server field errors survive unrelated edits and clear when the rejected value changes', () => {
  const draft = newProductDraft('c');
  draft.skus[0].sellerSku = 'EXISTING-SKU';
  const error = { fieldPath: 'skus.0.sellerSku', code: 'SKU_ALREADY_EXISTS', message: 'Mã SKU đã tồn tại' };
  const snapshots = snapshotProductIssues([error], draft);
  assert.deepEqual(refreshProductIssues(snapshots, draft, []), [error]);
  draft.name = 'Gà';
  assert.deepEqual(refreshProductIssues(snapshots, draft, []), [error]);
  draft.skus[0].sellerSku = 'NEW-SKU';
  assert.deepEqual(refreshProductIssues(snapshots, draft, []), []);
});

test('dynamic server errors resolve by field ID rather than array position', () => {
  const draft = newProductDraft('c');
  draft.attributes = [{ fieldId: 'origin', value: 'Old' }, { fieldId: 'other', value: 'Other' }];
  const error = { fieldPath: 'attributes.origin', code: 'UNSUPPORTED_ORIGIN', message: 'Giá trị không được hỗ trợ' };
  const snapshots = snapshotProductIssues([error], draft);
  draft.attributes.reverse();
  assert.deepEqual(refreshProductIssues(snapshots, draft, []), [error]);
  draft.attributes.find(field => field.fieldId === 'origin').value = 'Huế';
  assert.deepEqual(refreshProductIssues(snapshots, draft, []), []);
});

test('a removed SKU never transfers its server error to the replacement SKU at the same index', () => {
  const draft = newProductDraft('c');
  const error = { fieldPath: 'skus.0.price', code: 'PRICE_REJECTED', message: 'Giá không hợp lệ' };
  const snapshots = snapshotProductIssues([error, error], draft);
  assert.equal(refreshProductIssues(snapshots, draft, []).length, 1);
  draft.skus[0] = { ...draft.skus[0], id: 'replacement' };
  assert.deepEqual(refreshProductIssues(snapshots, draft, []), []);
});

test('an already corrected local error cannot hide a newer server error for the same input', () => {
  const draft = newProductDraft('c');
  const local = snapshotProductIssues([{ fieldPath: 'name', code: 'INVALID_VALUE', message: 'Nhập tên' }], draft);
  draft.name = 'Gà';
  const server = { fieldPath: 'name', code: 'INVALID_VALUE', message: 'Tên này không được hỗ trợ' };
  const snapshots = [...local, ...snapshotProductIssues([server], draft)];
  assert.deepEqual(refreshProductIssues(snapshots, draft, []), [server]);
});

test('pending uploads hide only resolved missing-file errors and retain unmet minimum counts', t => {
  const draft = newProductDraft('c');
  const fileSchema = { ...schema, fields: [{ fieldId: 'file', required: true, field: { section: 'COMPLIANCE', dataType: 'FILE', name: 'Tài liệu', validation: { minItems: 2 } } }] };
  const form = createFormControl({ defaultValues: draft });
  const unsubscribe = form.subscribe({ formState: { values: true }, callback() {} });
  t.after(unsubscribe);
  const reported = validateProductDraft(draft, fileSchema, config, true).filter(issue => issue.fieldPath === 'compliance.file');
  let result;
  function Probe({ count }) { result = useProductValidationFeedback(form, config, fileSchema, undefined, reported, [], { 'compliance.file': count }); return null; }
  renderToStaticMarkup(createElement(Probe, { count: 1 }));
  assert.equal(result.length, 1);
  renderToStaticMarkup(createElement(Probe, { count: 2 }));
  assert.deepEqual(result, []);
  assert.deepEqual(form.getValues('compliance'), []);
});

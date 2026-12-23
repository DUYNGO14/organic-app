import test from 'node:test';
import assert from 'node:assert/strict';
import { createFormControl } from 'react-hook-form';
import { ProductUploadQueue } from '../../src/features/seller/products/utils/product-upload-queue.ts';
import { commitProductUploads } from '../../src/features/seller/products/utils/product-upload-form.ts';
import { pendingProductUploads } from '../../src/features/seller/products/utils/product-upload.types.ts';
import { newProductDraft } from '../../src/features/seller/products/utils/product-draft.ts';
import { validateProductDraft } from '../../src/features/seller/products/utils/validate-product-draft.ts';
import { uniqueProductUploads } from '../../src/features/seller/products/utils/product-upload-duplicates.ts';

const flush = () => new Promise(resolve => setImmediate(resolve));
const asset = name => ({ uri: `file:///${name}.jpg`, fileName: `${name}.jpg`, mimeType: 'image/jpeg', size: 100 });
function setup(t, initial = []) {
  const draft = newProductDraft('c'); draft.mediaIds = initial.map(image => image.id);
  const form = createFormControl({ defaultValues: draft });
  const unsubscribe = form.subscribe({ formState: { values: true }, callback() {} });
  const calls = [], commits = [];
  const queue = new ProductUploadQueue({
    upload: (value, privateFile, signal) => new Promise((resolve, reject) => { calls.push({ value, privateFile, signal, resolve, reject }); }),
    errorMessage: error => error.message,
    commit: (...args) => { commits.push(args[0]); commitProductUploads(form, ...args); },
  }, initial);
  t.after(() => { queue.deactivate(); unsubscribe(); });
  return { queue, form, calls, commits };
}

test('uploads at most two files at once and commits gallery IDs in selection order', async t => {
  const { queue, form, calls } = setup(t);
  queue.add('mediaIds', ['a', 'b', 'c'].map(asset), 9, 0);
  assert.equal(calls.length, 2);
  assert.equal(queue.blocked, true);
  assert.deepEqual(pendingProductUploads(queue.getSnapshot()), { mediaIds: 3 });
  calls[1].resolve({ id: 'b' }); await flush();
  assert.equal(calls.length, 3);
  assert.deepEqual(form.getValues('mediaIds'), ['b']);
  calls[2].resolve({ id: 'c' }); await flush();
  calls[0].resolve({ id: 'a' }); await flush();
  assert.deepEqual(form.getValues('mediaIds'), ['a', 'b', 'c']);
  assert.equal(queue.blocked, false);
});

test('failed file retry retains its place without uploading successful files again', async t => {
  const { queue, form, calls } = setup(t);
  queue.add('mediaIds', ['a', 'b'].map(asset), 9, 0);
  calls[0].reject(new Error('timeout')); calls[1].resolve({ id: 'b' }); await flush();
  const failed = queue.getSnapshot().jobs.find(job => job.status === 'failed');
  assert.equal(failed.error, 'timeout'); assert.equal(queue.blocked, true);
  assert.equal(queue.remaining('mediaIds', 2, 1), 0);
  queue.retry(failed.key); queue.retry(failed.key);
  assert.equal(calls.length, 3);
  calls[2].resolve({ id: 'a' }); await flush();
  assert.deepEqual(form.getValues('mediaIds'), ['a', 'b']);
  assert.equal(queue.blocked, false);
});

test('cancelling all uploads aborts active requests, never starts queued files and ignores late successes', async t => {
  const { queue, form, calls } = setup(t);
  queue.add('mediaIds', ['a', 'b', 'c'].map(asset), 9, 0);
  queue.cancelAll();
  assert.equal(calls.length, 2);
  assert.ok(calls.every(call => call.signal.aborted));
  assert.equal(queue.blocked, false);
  for (const call of calls) call.resolve({ id: 'late' });
  await flush();
  assert.deepEqual(form.getValues('mediaIds'), []);
  assert.equal(queue.getSnapshot().jobs.length, 0);
});

test('reordering and removing gallery images preserve the chosen cover and clear removed SKU images', async t => {
  const { queue, form, calls } = setup(t, [{ id: 'old', uri: 'file:///old.jpg' }]);
  form.setValue('skus.0.imageId', 'old');
  queue.add('mediaIds', ['a', 'b'].map(asset), 3, 1);
  const a = queue.getSnapshot().jobs[1]; queue.move(a.key, -1);
  calls[1].resolve({ id: 'b' }); calls[0].resolve({ id: 'a' }); await flush();
  assert.deepEqual(form.getValues('mediaIds'), ['a', 'old', 'b']);
  queue.removeMedia('mediaIds', 'old');
  assert.deepEqual(form.getValues('mediaIds'), ['a', 'b']);
  assert.equal(form.getValues('skus.0.imageId'), undefined);
});

test('field jobs survive step changes and merge into current values without losing other edits', async t => {
  const { queue, form, calls } = setup(t);
  form.setValue('attributes', [{ fieldId: 'photos', value: ['existing'] }, { fieldId: 'name', value: 'Old' }]);
  queue.add('attributes.photos', [asset('a'), asset('b')], 3, 1, 'c');
  form.setValue('name', 'Edited while uploading');
  form.setValue('attributes', [{ fieldId: 'name', value: 'New' }, { fieldId: 'photos', value: ['existing'] }]);
  calls[1].resolve({ id: 'b' }); await flush(); calls[0].resolve({ id: 'a' }); await flush();
  assert.equal(form.getValues('name'), 'Edited while uploading');
  assert.equal(form.getValues('attributes').find(field => field.fieldId === 'name').value, 'New');
  assert.deepEqual(form.getValues('attributes').find(field => field.fieldId === 'photos').value, ['existing', 'a', 'b']);
  queue.removeMedia('attributes.photos', 'a');
  assert.deepEqual(form.getValues('attributes').find(field => field.fieldId === 'photos').value, ['existing', 'b']);
});

test('category changes cancel obsolete field jobs without attaching their late responses', async t => {
  const { queue, form, calls } = setup(t);
  queue.add('compliance.file', [asset('certificate')], 2, 0, 'c', true);
  assert.equal(calls[0].privateFile, true);
  form.setValue('categoryId', 'new'); form.setValue('compliance', []);
  queue.cancelWhere(job => job.target !== 'mediaIds', false);
  calls[0].resolve({ id: 'late-document' }); await flush();
  assert.deepEqual(form.getValues('compliance'), []);
  assert.equal(queue.blocked, false);
});

test('retained compatible field media from an old category are not deleted by a new category upload', async t => {
  const { queue, form, calls } = setup(t);
  queue.add('attributes.photos', [asset('old')], 3, 0, 'c');
  calls[0].resolve({ id: 'retained' }); await flush();
  form.setValue('categoryId', 'new');
  queue.cancelWhere(job => job.target !== 'mediaIds', false);
  queue.add('attributes.photos', [asset('new')], 3, 1, 'new');
  calls[1].resolve({ id: 'added' }); await flush();
  assert.deepEqual(form.getValues('attributes').find(field => field.fieldId === 'photos').value, ['retained', 'added']);
});

test('picker reservations and failed jobs cannot exceed capacity or restart after cancellation', async t => {
  const { queue, calls } = setup(t);
  const token = queue.beginPick('mediaIds');
  assert.ok(token); assert.equal(queue.beginPick('attributes.file'), undefined);
  assert.equal(queue.blocked, true);
  queue.cancelAll(); assert.equal(queue.isPicking(token), false);
  queue.endPick(token); assert.equal(queue.blocked, false);
  queue.add('mediaIds', ['a', 'b', 'c'].map(asset), 2, 0);
  queue.add('mediaIds', [asset('extra')], 2, 0);
  assert.equal(queue.getSnapshot().jobs.length, 2);
  calls[0].reject(new Error('network')); await flush();
  const failed = queue.getSnapshot().jobs.find(job => job.status === 'failed');
  queue.remove(failed.key); assert.equal(queue.remaining('mediaIds', 2, 0), 1);
});

test('reset and unmount ignore late responses without overwriting freshly loaded data', async t => {
  const { queue, form, calls } = setup(t);
  queue.add('mediaIds', [asset('old-upload')], 9, 0);
  form.setValue('mediaIds', ['fresh']); queue.reset([{ id: 'fresh' }]);
  calls[0].resolve({ id: 'late' }); await flush();
  assert.deepEqual(form.getValues('mediaIds'), ['fresh']);
  queue.add('mediaIds', [asset('unmounted')], 9, 1);
  queue.deactivate(); calls[1].resolve({ id: 'late-again' }); await flush();
  assert.deepEqual(form.getValues('mediaIds'), ['fresh']);
});

test('pending uploads satisfy only step navigation; final validation still requires real media IDs', () => {
  const draft = newProductDraft('c'), config = { maxNameLength: 255, maxImages: 9, maxAxes: 2, maxSkus: 100 };
  const schema = { categoryId: 'c', canCreateProduct: true, hasInputFields: true, fields: [
    { fieldId: 'document', required: true, field: { section: 'COMPLIANCE', dataType: 'FILE', name: 'Chứng nhận', validation: { minItems: 2, maxItems: 3 } } },
  ] };
  const queueValidation = validateProductDraft(draft, schema, config, true, [], { mediaIds: 1, 'compliance.document': 2 });
  assert.ok(!queueValidation.some(issue => ['mediaIds', 'compliance.document'].includes(issue.fieldPath)));
  assert.ok(queueValidation.some(issue => issue.fieldPath === 'name'));
  const strict = validateProductDraft(draft, schema, config, true);
  assert.ok(strict.some(issue => issue.fieldPath === 'mediaIds'));
  assert.ok(strict.some(issue => issue.fieldPath === 'compliance.document'));
  assert.deepEqual(draft.mediaIds, []);
});

test('duplicate photos are removed by source ID or file content, never by filename and size alone', () => {
  const original = { ...asset('original'), assetId: 'library-a', fingerprint: 'md5:aaa' };
  const repeatedSource = { ...asset('new-export'), assetId: 'library-a', fingerprint: 'md5:new-export' };
  const copiedFile = { ...asset('different-name'), fingerprint: 'md5:aaa' };
  const distinct = { ...asset('original'), uri: 'file:///another.jpg', fingerprint: 'md5:bbb' };
  const result = uniqueProductUploads([original, repeatedSource, copiedFile, distinct], []);
  assert.equal(result.duplicates, 2);
  assert.deepEqual(result.assets, [original, distinct]);
});

test('queued, failed and completed duplicates cannot start a second upload, but removed photos can be added again', async t => {
  const { queue, calls, form } = setup(t);
  const original = { ...asset('a'), fingerprint: 'md5:aaa' }, copy = { ...asset('copy'), fingerprint: 'md5:aaa' };
  queue.add('mediaIds', [original], 9, 0);
  assert.equal(queue.add('mediaIds', [copy], 9, 0).duplicates, 1);
  assert.equal(calls.length, 1);
  calls[0].reject(new Error('network')); await flush();
  assert.equal(queue.add('mediaIds', [copy], 9, 0).duplicates, 1);
  const job = queue.getSnapshot().jobs[0]; queue.retry(job.key);
  calls[1].resolve({ id: 'ready' }); await flush();
  assert.equal(queue.add('mediaIds', [copy], 9, 1).duplicates, 1);
  assert.equal(calls.length, 2);
  assert.deepEqual(form.getValues('mediaIds'), ['ready']);
  queue.remove(job.key); queue.add('mediaIds', [copy], 9, 0);
  assert.equal(calls.length, 3);
});

test('duplicate selection does not consume capacity reserved for a distinct photo', async t => {
  const { queue, calls, form } = setup(t);
  queue.add('mediaIds', [{ ...asset('a'), fingerprint: 'md5:aaa' }], 2, 0);
  calls[0].resolve({ id: 'a' }); await flush();
  const result = queue.add('mediaIds', [{ ...asset('copy'), fingerprint: 'md5:aaa' }, { ...asset('b'), fingerprint: 'md5:bbb' }], 2, form.getValues('mediaIds').length);
  assert.equal(result.duplicates, 1);
  assert.equal(queue.getSnapshot().jobs.length, 2);
  assert.equal(calls[1].value.fileName, 'b.jpg');
});

test('cancelling duplicate checks aborts their dedicated signal without affecting existing uploads', t => {
  const { queue, calls } = setup(t);
  queue.add('mediaIds', [asset('a')], 9, 0);
  const token = queue.beginPick('mediaIds'), signal = queue.pickerSignal(token);
  queue.endPick(token);
  assert.equal(signal.aborted, true);
  assert.equal(calls[0].signal.aborted, false);
});

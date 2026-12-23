import test from 'node:test';
import assert from 'node:assert/strict';
import { ProductUploadQueue } from '../../src/features/seller/products/utils/product-upload-queue.ts';
import { pendingProductUploads } from '../../src/features/seller/products/utils/product-upload.types.ts';

const flush = () => new Promise(resolve => setImmediate(resolve));
const asset = name => ({ uri: `file:///${name}.jpg`, mimeType: 'image/jpeg' });
function setup(t, initial = []) {
  const reads = [], uploads = [], duplicates = [], commits = [];
  const queue = new ProductUploadQueue({
    identify: (value, signal) => new Promise((resolve, reject) => reads.push({ value, signal, resolve: hash => resolve({ ...value, fingerprint: hash }), reject })),
    upload: (value, privateFile, signal) => new Promise((resolve, reject) => uploads.push({ value, signal, resolve, reject })),
    commit: (...args) => commits.push(args), duplicate: job => duplicates.push(job), errorMessage: error => error.message,
  }, initial);
  t.after(() => queue.deactivate());
  return { queue, reads, uploads, duplicates, commits };
}

test('previews publish immediately; picker closes and another selection works while identity is pending', async t => {
  const { queue, reads, uploads } = setup(t);
  const token = queue.beginPick('mediaIds');
  queue.add('mediaIds', [asset('a')], 9, 0);
  assert.equal(queue.getSnapshot().jobs[0].asset.uri, asset('a').uri);
  assert.equal(queue.getSnapshot().jobs[0].status, 'checking');
  assert.deepEqual(pendingProductUploads(queue.getSnapshot()), { mediaIds: 1 });
  queue.endPick(token);
  const next = queue.beginPick('mediaIds'); assert.ok(next); queue.endPick(next);
  assert.equal(queue.blocked, true); assert.equal(uploads.length, 0);
  await flush(); assert.equal(reads[0].signal.aborted, false);
  reads[0].resolve('a'); await flush();
  assert.equal(uploads.length, 1);
});

test('later duplicate cannot upload first even when its check finishes first and gallery is reordered', async t => {
  const { queue, reads, uploads, duplicates } = setup(t);
  queue.add('mediaIds', [asset('first')], 9, 0);
  queue.add('mediaIds', [asset('later')], 9, 0);
  const later = queue.getSnapshot().jobs[1]; queue.move(later.key, -1);
  await flush(); reads[1].resolve('same'); await flush();
  assert.equal(uploads.length, 0);
  reads[0].resolve('same'); await flush();
  assert.equal(uploads.length, 1); assert.equal(uploads[0].value.uri, asset('first').uri);
  assert.equal(duplicates.length, 1); assert.equal(duplicates[0].key, later.key);
  assert.equal(queue.getSnapshot().jobs.length, 1);
});

test('identity reads are limited to two and a shared existing image is checked only once', async t => {
  const { queue, reads, uploads } = setup(t, [{ id: 'old', uri: 'https://media.test/old.jpg' }]);
  queue.add('mediaIds', ['a', 'b', 'c'].map(asset), 9, 1);
  await flush(); assert.equal(reads.length, 2);
  reads[0].resolve('a'); reads[1].resolve('b'); await flush();
  assert.equal(reads.length, 4); assert.equal(uploads.length, 0);
  reads.find(read => read.value.uri === asset('c').uri).resolve('c');
  reads.find(read => read.value.uri.startsWith('https:')).resolve('old'); await flush();
  assert.equal(uploads.length, 2);
  assert.equal(reads.filter(read => read.value.uri.startsWith('https:')).length, 1);
  uploads[0].resolve({ id: 'a' }); await flush(); assert.equal(uploads.length, 3);
});

test('failed identity can retry; no upload starts before successful verification', async t => {
  const { queue, reads, uploads } = setup(t);
  queue.add('mediaIds', [asset('a')], 9, 0); await flush();
  reads[0].reject(new Error('read failed')); await flush();
  const failed = queue.getSnapshot().jobs[0];
  assert.equal(failed.failureStage, 'checking'); assert.equal(uploads.length, 0);
  queue.retry(failed.key); await flush();
  assert.equal(reads.length, 2); reads[1].resolve('a'); await flush();
  assert.equal(uploads.length, 1);
});

test('exit aborts identity and ignores its late result without committing or uploading', async t => {
  const { queue, reads, uploads, commits } = setup(t);
  queue.add('mediaIds', [asset('a')], 9, 0); await flush(); queue.cancelAll();
  assert.equal(reads[0].signal.aborted, true);
  const count = commits.length; reads[0].resolve('a'); await flush();
  assert.equal(uploads.length, 0); assert.equal(commits.length, count);
  assert.equal(queue.getSnapshot().jobs.length, 0);
});

test('removing an earlier photo lets the later matching photo continue without inheriting cancellation', async t => {
  const { queue, reads, uploads } = setup(t);
  queue.add('mediaIds', [asset('first'), asset('later')], 9, 0); await flush();
  reads[1].resolve('same'); await flush();
  queue.remove(queue.getSnapshot().jobs[0].key);
  reads[0].resolve('same'); await flush();
  assert.equal(uploads.length, 1); assert.equal(uploads[0].value.uri, asset('later').uri);
});

test('changing category cancels only obsolete field checks and does not block gallery verification', async t => {
  const { queue, reads, uploads } = setup(t);
  queue.add('attributes.photos', [asset('field')], 9, 0, 'old');
  queue.add('mediaIds', [asset('gallery')], 9, 0); await flush();
  queue.cancelWhere(job => job.target !== 'mediaIds' && job.categoryId !== 'new', false);
  assert.equal(reads[0].signal.aborted, true); assert.equal(reads[1].signal.aborted, false);
  reads[0].resolve('field'); reads[1].resolve('gallery'); await flush();
  assert.equal(uploads.length, 1); assert.equal(uploads[0].value.uri, asset('gallery').uri);
});

test('reset ignores old checks and leaves freshly loaded IDs intact', async t => {
  const { queue, reads, uploads, commits } = setup(t);
  queue.add('mediaIds', [asset('old')], 9, 0); await flush();
  queue.reset([{ id: 'fresh', uri: 'https://media.test/fresh.jpg' }]);
  reads[0].resolve('old'); await flush();
  assert.equal(uploads.length, 0); assert.equal(commits.length, 0);
  assert.deepEqual(queue.getSnapshot().jobs.map(job => job.mediaId), ['fresh']);
});

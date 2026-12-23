import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { ProductUploadQueue } from '../../src/features/seller/products/utils/product-upload-queue.ts';

const key = Symbol.for('adigo.test.upload-identity');
const state = `globalThis[Symbol.for('adigo.test.upload-identity')]`;
const stub = source => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
registerHooks({ resolve(specifier, context, next) {
  if (specifier === 'expo-image') return stub(`export const Image = {getCachePathAsync: async () => ${state}.cached ?? null};`);
  if (specifier === 'expo-file-system/legacy') return stub(`
    export const cacheDirectory = 'file:///cache/';
    export const getInfoAsync = async (uri, options) => {
      ${state}.reads.push([uri, options]);
      return uri === 'file:///missing' ? {exists:false} : {exists:true, isDirectory:false, md5:${state}.hashes.get(uri) ?? 'ABC'};
    };
    export const deleteAsync = async (path, options) => { ${state}.deleted.push([path, options]); };
    export const createDownloadResumable = (url, path) => ({
      downloadAsync: () => {
        ${state}.downloads.push([url, path]);
        if (${state}.wait) return new Promise((resolve, reject) => { ${state}.reject = reject; });
        ${state}.hashes.set(path, 'ABC');
        return Promise.resolve({uri:path});
      },
      cancelAsync: async () => { ${state}.cancelled++; ${state}.reject?.(new Error('cancelled')); }
    });`);
  if (specifier === 'expo-image-picker') return stub(`export const launchImageLibraryAsync = async () => ${state}.selection;`);
  if (specifier === 'expo-document-picker') return stub(`export const getDocumentAsync = async () => ({canceled:true});`);
  return next(specifier, context);
} });
const { identifyProductUpload } = await import('../../src/features/seller/products/utils/product-upload-identity.ts');
const { pickProductUploadAssets } = await import('../../src/features/seller/products/utils/product-upload-picker.ts');

function setup(t) {
  const value = { hashes: new Map(), reads: [], downloads: [], deleted: [], cancelled: 0 };
  globalThis[key] = value;
  t.after(() => { delete globalThis[key]; });
  return value;
}

test('local content fingerprints come from native file data, including copied files with different names', async t => {
  const state = setup(t);
  const first = await identifyProductUpload({ uri: 'file:///a.jpg', fileName: 'a.jpg' });
  const second = await identifyProductUpload({ uri: 'file:///copy.png', fileName: 'copy.png' });
  assert.equal(first.fingerprint, 'md5:abc');
  assert.equal(second.fingerprint, first.fingerprint);
  assert.ok(state.reads.every(([, options]) => options.md5 === true));
});

test('picker returns local previews without reading file contents', async t => {
  const state = setup(t);
  state.selection = { canceled: false, assets: [{ uri: 'file:///picked.jpg', assetId: 'library-id', fileName: 'picked.jpg', mimeType: 'image/jpeg', fileSize: 100, width: 1000, height: 1000 }] };
  const result = await pickProductUploadAssets(9, 100000);
  assert.equal(result.assets[0].assetId, 'library-id');
  assert.equal(result.assets[0].uri, 'file:///picked.jpg');
  assert.equal(result.assets[0].fingerprint, undefined);
  assert.deepEqual(state.reads, []);
});

test('unreadable local files are rejected rather than uploaded without duplicate checks', async t => {
  const state = setup(t);
  state.selection = { canceled: false, assets: [{ uri: 'file:///missing', mimeType: 'image/jpeg', width: 1000, height: 1000 }] };
  const result = await pickProductUploadAssets(9, 100000);
  const queue = new ProductUploadQueue({ identify: identifyProductUpload, upload: async () => assert.fail('must not upload unreadable files'), commit() {}, errorMessage: String });
  t.after(() => queue.deactivate());
  queue.add('mediaIds', result.assets, 9, 0);
  assert.equal(queue.getSnapshot().jobs[0].status, 'checking');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(queue.getSnapshot().jobs[0].status, 'failed');
  assert.match(queue.getSnapshot().jobs[0].error, /Không kiểm tra được ảnh/);
});

test('persisted public images are checked once and copied local files are skipped without uploading', async t => {
  const state = setup(t);
  const queue = new ProductUploadQueue({ identify: identifyProductUpload, upload: async () => assert.fail('must not upload a duplicate'), commit() {}, errorMessage: String }, [{ id: 'existing', uri: 'https://media.example.test/photo.jpg' }]);
  t.after(() => queue.deactivate());
  queue.add('mediaIds', [{ uri: 'file:///copy.jpg' }], 9, 1);
  assert.equal(queue.getSnapshot().jobs.length, 2);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(state.downloads.length, 1);
  assert.equal(state.deleted.length, 1);
  assert.equal(state.deleted[0][1].idempotent, true);
  queue.add('mediaIds', [{ uri: 'file:///copy-again.jpg' }], 9, 1);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(state.downloads.length, 1);
  const result = queue.add('mediaIds', [{ uri: 'file:///copy.jpg', fingerprint: 'md5:abc' }], 9, 1);
  assert.equal(result.duplicates, 1);
  assert.equal(queue.getSnapshot().jobs.length, 1);
});

test('leaving during remote duplicate checks aborts the download and cleans the temporary file', async t => {
  const state = setup(t); state.wait = true;
  const controller = new AbortController();
  const pending = identifyProductUpload({ uri: 'https://media.example.test/photo.jpg' }, controller.signal);
  await new Promise(resolve => setImmediate(resolve));
  controller.abort();
  await assert.rejects(pending);
  assert.equal(state.cancelled, 1);
  assert.equal(state.deleted.length, 1);
  assert.ok(state.deleted[0][0].startsWith('file:///cache/adigo-image-check-'));
});

test('existing image disk cache is used before making another network request', async t => {
  const state = setup(t); state.cached = '/native-cache/photo.jpg';
  const asset = await identifyProductUpload({ uri: 'https://media.example.test/photo.jpg' });
  assert.equal(asset.fingerprint, 'md5:abc');
  assert.equal(state.reads[0][0], 'file:///native-cache/photo.jpg');
  assert.deepEqual(state.downloads, []);
  assert.deepEqual(state.deleted, []);
});

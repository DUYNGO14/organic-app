import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

const key = Symbol.for('adigo.test.upload-transport');
const http = new URL('./upload-http', import.meta.url).href;
const stub = source => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === '@/lib/axios') return { url: http, shortCircuit: true };
    if (specifier === '@/config/env') return stub('export const env = {EXPO_PUBLIC_UPLOAD_URL:"https://upload.example.test", EXPO_PUBLIC_MEDIA_CLIENT_ANDROID:"test-client", EXPO_PUBLIC_MEDIA_CLIENT_SECRET_ANDROID:"test-config"};');
    if (specifier === 'react-native') return stub('export const Platform = {OS:"android"};');
    if (specifier === '@/features/media') return { url: new URL('../../src/features/media/media-upload.api.ts', import.meta.url).href, shortCircuit: true };
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url !== http) return next(url, context);
    return { format: 'module', shortCircuit: true, source: `
      export default {post: (...args) => globalThis[Symbol.for('adigo.test.upload-transport')].post(...args)};
      export const postWithBearer = (...args) => globalThis[Symbol.for('adigo.test.upload-transport')].transfer(...args);` };
  },
});
const { uploadProductMedia } = await import('../../src/features/seller/products/api/product-media.api.ts');

function setup(t, signal, privateFile = false) {
  const calls = [], media = { id: 'media', originalName: 'photo.jpg', filename: 'photo.jpg', type: privateFile ? 'document' : 'image',
    purpose: privateFile ? 'document' : 'product', mimeType: 'image/jpeg', extension: 'jpg', size: 100, visibility: privateFile ? 'private' : 'public', status: 'ready' };
  globalThis[key] = {
    post: async (url, body, config) => {
      calls.push({ stage: url.endsWith('media-access') ? 'permission' : 'token', url, body, config });
      assert.equal(config.signal, signal);
      if (url.endsWith('media-access')) {
        assert.equal(config.requireSession, true);
        return { data: { success: true, data: { authorized: true, userId: 'seller' } } };
      }
      return { data: { tokenType: 'Bearer', accessToken: 'test-upload-token', expiresIn: 60, client: 'test', purpose: media.purpose } };
    },
    transfer: async (url, body, token, config) => {
      calls.push({ stage: 'transfer', url, body, config });
      assert.equal(config.signal, signal);
      assert.deepEqual(config.params, { purpose: media.purpose, visibility: media.visibility });
      assert.ok(body instanceof FormData);
      return media;
    },
  };
  t.after(() => { delete globalThis[key]; });
  return calls;
}

for (const privateFile of [false, true]) test(`cancellation signal reaches seller authorization, token and upload without changing privacy: private=${privateFile}`, async t => {
  const controller = new AbortController(), calls = setup(t, controller.signal, privateFile);
  const result = await uploadProductMedia({ uri: 'file:///photo.jpg', mimeType: 'image/jpeg' }, privateFile, controller.signal);
  assert.equal(result.id, 'media');
  assert.deepEqual(calls.map(call => call.stage), ['permission', 'token', 'transfer']);
  assert.equal(calls[1].body.uploadedByType, 'seller');
  assert.equal(calls[2].config.timeout, 60000);
});

test('permission failure never obtains an upload token or transfers bytes', async t => {
  const controller = new AbortController(), calls = setup(t, controller.signal);
  globalThis[key].post = async () => { calls.push('permission'); throw new Error('not authorized'); };
  await assert.rejects(uploadProductMedia({ uri: 'file:///photo.jpg' }, false, controller.signal));
  assert.deepEqual(calls, ['permission']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const key = Symbol.for('adigo.test.upload-task');
const state = `globalThis[Symbol.for('adigo.test.upload-task')]`;
const reactUrl = import.meta.resolve('react');
const stub = source => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'react-native') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const View = ({children, className}) => createElement('div', {'data-class':className}, children);
      export const Text = ({children}) => createElement('span', null, children);
      export const Pressable = props => { ${state}.buttons.push(props); return createElement('button', {disabled:props.disabled}, props.children); };
      export const ActivityIndicator = () => { ${state}.spinners++; return null; };
      export const StyleSheet = {absoluteFill:{}};`);
    if (specifier === 'expo-image') return stub(`import {createElement} from ${JSON.stringify(reactUrl)}; export const Image = ({source}) => createElement('img', {src:source.uri});`);
    if (specifier === 'lucide-react-native') return stub('const Icon = () => null; export const X=Icon, FileText=Icon, ImageOff=Icon, RotateCw=Icon;');
    if (specifier === '@/components/common') return stub(`export const IconButton = props => { ${state}.buttons.push({...props, accessibilityLabel:props.label}); return null; };`);
    if (specifier === '@/hooks/use-app-colors') return stub('export const useAppColors = () => ({});');
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.endsWith('/ProductUploadTask.tsx')) return next(url, context);
    return { format: 'module', shortCircuit: true, source: ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText };
  },
});
const { ProductUploadTask } = await import('../../src/features/seller/products/components/media/ProductUploadTask.tsx');

function render(t, status, image = true, disabled = false) {
  const captures = { buttons: [], spinners: 0, cancelled: 0, retried: 0 };
  globalThis[key] = captures;
  t.after(() => { delete globalThis[key]; });
  const job = { key: 'job', target: 'mediaIds', status, asset: { uri: 'file:///photo.jpg', fileName: 'very-long-photo-filename.jpg' }, error: 'Mạng không ổn định' };
  const html = renderToStaticMarkup(createElement(ProductUploadTask, { job, image, disabled, onCancel: () => captures.cancelled++, onRetry: () => captures.retried++ }));
  return { ...captures, captures, html };
}

for (const status of ['checking', 'queued', 'uploading']) test(`${status} images use a matching square thumbnail with an accessible cancel control`, t => {
  const { html, captures } = render(t, status);
  assert.match(html, /h-24 w-24/);
  assert.match(html, /file:\/\/\/photo.jpg/);
  assert.doesNotMatch(html, /very-long-photo-filename|160/);
  assert.match(html, status === 'checking' ? /Đang kiểm tra/ : status === 'queued' ? /Chờ tải/ : /Đang tải/);
  assert.doesNotMatch(html, /absolute inset-0 bg-photo-scrim\/40/);
  assert.equal(captures.spinners, status === 'uploading' ? 1 : 0);
  const cancel = captures.buttons.find(button => button.accessibilityLabel === 'Hủy tải ảnh');
  assert.match(cancel.className, /h-12 w-12/);
  cancel.onPress(); assert.equal(captures.cancelled, 1);
});

test('failed image exposes independent retry and discard actions without oversized buttons', t => {
  const { captures, html } = render(t, 'failed');
  assert.match(html, /Thử lại/);
  captures.buttons.find(button => button.accessibilityLabel === 'Thử tải lại ảnh').onPress();
  captures.buttons.find(button => button.accessibilityLabel === 'Bỏ ảnh lỗi').onPress();
  assert.equal(captures.retried, 1); assert.equal(captures.cancelled, 1);
  assert.equal(captures.spinners, 0);
});

test('file rows retain useful filenames, errors and 48px icon actions', t => {
  const { captures, html } = render(t, 'failed', false);
  assert.match(html, /very-long-photo-filename|Mạng không ổn định/);
  assert.ok(captures.buttons.every(button => button.size === 'lg'));
});

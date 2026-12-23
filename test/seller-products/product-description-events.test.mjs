import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';
import { Children, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const key = Symbol.for('adigo.test.description-events');
const state = `globalThis[Symbol.for('adigo.test.description-events')]`;
const reactUrl = import.meta.resolve('react');
const sourceUrl = source => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'react-native') return sourceUrl(`import {createElement} from ${JSON.stringify(reactUrl)};
      const Block = ({children}) => createElement('div', null, children);
      export const Text = Block, View = Block, TextInput = Block;
      export const Platform = {OS:'android'}, UIManager = {getViewManagerConfig: () => true};
      export const Pressable = props => { ${state}.buttons.push(props); return createElement(Block, props); };`);
    if (specifier === 'react-native-enriched-html') return sourceUrl(`export const EnrichedTextInput = props => { ${state}.input = props; return null; };`);
    if (specifier === 'lucide-react-native') return sourceUrl('const Icon = () => null; export const Bold=Icon, Heading3=Icon, Italic=Icon, List=Icon, Underline=Icon;');
    if (specifier === '@/components/common') return sourceUrl(`export const FieldFrame = props => { ${state}.frame = props; return props.children; };`);
    if (specifier === '@/hooks/use-app-colors') return sourceUrl('export const useAppColors = () => ({});');
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.endsWith('/ProductDescriptionEditor.tsx')) return next(url, context);
    return { format: 'module', shortCircuit: true, source: ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText };
  },
});
const { ProductDescriptionEditor } = await import('../../src/features/seller/products/components/fields/ProductDescriptionEditor.tsx');

function mount(t, error) {
  const captures = { buttons: [], changes: [] };
  globalThis[key] = captures;
  t.after(() => { delete globalThis[key]; });
  renderToStaticMarkup(createElement(ProductDescriptionEditor, { value: 'Gà organic', disabled: false, error, onChange: html => captures.changes.push(html) }));
  return captures;
}

test('native HTML normalization during mount does not dirty the product form', t => {
  const { input, changes } = mount(t);
  input.onChangeHtml({ nativeEvent: { value: '<p>Gà organic</p>' } });
  input.onChangeHtml({ nativeEvent: { value: '<p>Gà organic</p>\n' } });
  assert.deepEqual(changes, []);
  input.onFocus();
  assert.deepEqual(changes, []);
  input.onChangeHtml({ nativeEvent: { value: '<p>Gà mới nhập</p>' } });
  assert.deepEqual(changes, ['<p>Gà mới nhập</p>']);
});

test('format-only changes from the toolbar still reach the product form', t => {
  const { input, buttons, changes } = mount(t);
  buttons.find(button => button.accessibilityLabel === 'In đậm').onPress();
  input.onChangeHtml({ nativeEvent: { value: '<p><b>Gà organic</b></p>' } });
  assert.deepEqual(changes, ['<p><b>Gà organic</b></p>']);
});

test('description validation appears through the same inline FieldFrame as standard inputs', t => {
  const { frame } = mount(t, 'Nhập mô tả sản phẩm.');
  assert.equal(frame.error, 'Nhập mô tả sản phẩm.');
  assert.match(Children.toArray(frame.children)[0].props.className, /border-danger/);
});

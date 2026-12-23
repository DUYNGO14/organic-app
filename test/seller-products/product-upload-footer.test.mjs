import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const key = Symbol.for('adigo.test.upload-footer');
const reactUrl = import.meta.resolve('react');
const stub = source => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'react-native') return stub(`import {createElement} from ${JSON.stringify(reactUrl)}; export const View = ({children}) => createElement('div', null, children); export const Text = View; export const useWindowDimensions = () => ({width:390});`);
    if (specifier === 'lucide-react-native') return stub('export const ArrowLeft = null, ArrowRight = null, Eye = null, Save = null, Send = null;');
    if (specifier === '../shared/ProductActionButton') return stub(`export const ProductActionButton = props => { globalThis[Symbol.for('adigo.test.upload-footer')].push(props); return null; };`);
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.endsWith('/ProductWizardFooter.tsx')) return next(url, context);
    return { format: 'module', shortCircuit: true, source: ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText };
  },
});
const { ProductWizardFooter } = await import('../../src/features/seller/products/components/editor/ProductWizardFooter.tsx');
function render(t, props) {
  const buttons = [];
  globalThis[key] = buttons;
  t.after(() => { delete globalThis[key]; });
  renderToStaticMarkup(createElement(ProductWizardFooter, { step: 1, busy: false, blocked: false, actions: {}, ...props }));
  return Object.fromEntries(buttons.map(button => [button.label, button]));
}

test('upload keeps next, previous and preview enabled with no global button spinners', t => {
  const buttons = render(t, { uploadsBlocked: true, uploadCount: 2 });
  assert.equal(buttons['Lưu nháp'].disabled, true);
  for (const name of ['Tiếp tục', 'Quay lại', 'Xem trước']) assert.equal(buttons[name].disabled, false, name);
  assert.ok(Object.values(buttons).every(button => !button.loading));
});

test('upload disables submission at the final step while preview and previous remain available', t => {
  const buttons = render(t, { step: 4, uploadsBlocked: true });
  assert.equal(buttons['Gửi duyệt'].disabled, true);
  assert.equal(buttons['Xem trước'].disabled, false);
  assert.equal(buttons['Quay lại'].disabled, false);
});

for (const pendingAction of ['save', 'submit']) test(`only the active ${pendingAction} action shows a spinner`, t => {
  const buttons = render(t, { step: 4, busy: true, blocked: true, pendingAction });
  const loading = Object.values(buttons).filter(button => button.loading).map(button => button.label);
  assert.deepEqual(loading, [pendingAction === 'save' ? 'Lưu nháp' : 'Gửi duyệt']);
  assert.ok(Object.values(buttons).every(button => button.disabled));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFormControl, FormProvider } from 'react-hook-form';
import { ProductEditorContext } from '../../src/features/seller/products/contexts/product-editor-context.ts';
import { newProductDraft } from '../../src/features/seller/products/utils/product-draft.ts';

const key = Symbol.for('adigo.test.dynamic-field-feedback');
const state = `globalThis[Symbol.for('adigo.test.dynamic-field-feedback')]`;
const reactUrl = import.meta.resolve('react');
const stub = source => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === './ProductChoiceField') return { url: new URL('./ProductChoiceField.tsx', context.parentURL).href, shortCircuit: true };
    if (specifier === 'react-native') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const View = ({children}) => createElement('div', null, children);
      export const Text = ({children}) => createElement('span', null, children);`);
    if (specifier === '@/components/common') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const Input = props => { ${state}.input = props; return createElement('input', {defaultValue: props.value}); };
      export const PrimaryBtn = () => null;`);
    if (specifier === '@/components/common/FormInputs') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const SelectInput = props => { ${state}.select = props; return createElement('span', null, props.options.find(option => option.value === props.value)?.label); };
      export const MultiSelectInput = SelectInput, DateTimeInput = () => null;
      export const formatApiDate = value => value;`);
    if (specifier === './ProductMediaField') return stub('export const ProductMediaField = () => null;');
    if (specifier === './ProductNumericInput') return stub('export const ProductNumericInput = () => null;');
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!/\/(ProductDynamicField|ProductChoiceField)\.tsx$/.test(url)) return next(url, context);
    return { format: 'module', shortCircuit: true, source: ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText };
  },
});
const { ProductDynamicField } = await import('../../src/features/seller/products/components/fields/ProductDynamicField.tsx');

function setup(t, field, section = 'attributes', code = 'INVALID_VALUE') {
  globalThis[key] = {};
  const form = createFormControl({ defaultValues: newProductDraft('c') });
  const unsubscribe = form.subscribe({ formState: { values: true }, callback() {} });
  t.after(() => { unsubscribe(); delete globalThis[key]; });
  const row = { fieldId: 'field', required: true, field };
  // Keep the original parent error unchanged: the actual field must react to its watched value.
  const editor = { disabled: false, issues: [{ fieldPath: `${section}.field`, code, message: `Nhập ${field.name}.` }] };
  const render = () => renderToStaticMarkup(createElement(FormProvider, form,
    createElement(ProductEditorContext.Provider, { value: editor }, createElement(ProductDynamicField, { row, section }))));
  return { render, input: () => globalThis[key].input, select: () => globalThis[key].select, form };
}

for (const dataType of ['TEXT', 'TEXTAREA']) test(`${dataType}: typing clears the required error while the original parent error remains`, t => {
  const view = setup(t, { dataType, name: 'Tổ chức chịu trách nhiệm', section: 'ATTRIBUTE', validation: { minLength: 3 } });
  assert.match(view.render(), /Nhập Tổ chức chịu trách nhiệm/);
  view.input().onChangeText('Nc');
  assert.match(view.render(), /giá trị không hợp lệ/);
  view.input().onChangeText('Ncj');
  assert.doesNotMatch(view.render(), /Nhập Tổ chức chịu trách nhiệm|giá trị không hợp lệ/);
  assert.equal(view.form.getValues('attributes')[0].value, 'Ncj');
  view.input().onChangeText('   ');
  assert.match(view.render(), /Nhập Tổ chức chịu trách nhiệm/);
});

test('selecting Việt Nam clears the country required error through the real choice handler', t => {
  const view = setup(t, { dataType: 'SELECT', name: 'Quốc gia xuất xứ', section: 'ATTRIBUTE', options: [{ id: 'vn', label: 'Việt Nam' }] });
  assert.match(view.render(), /Nhập Quốc gia xuất xứ/);
  view.select().onChange('vn');
  const html = view.render();
  assert.match(html, /Việt Nam/);
  assert.doesNotMatch(html, /Nhập Quốc gia xuất xứ/);
});

test('choosing false is valid for required boolean compliance fields', t => {
  const view = setup(t, { dataType: 'BOOLEAN', name: 'Kiểm định', section: 'COMPLIANCE' }, 'compliance');
  assert.match(view.render(), /Nhập Kiểm định/);
  view.select().onChange('false');
  assert.doesNotMatch(view.render(), /Nhập Kiểm định/);
  assert.equal(view.form.getValues('compliance')[0].value, false);
});

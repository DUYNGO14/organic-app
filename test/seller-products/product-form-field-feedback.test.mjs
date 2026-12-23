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
import { useProductFieldError } from '../../src/features/seller/products/hooks/use-product-field-error.ts';

const key = Symbol.for('adigo.test.form-field-feedback');
const state = `globalThis[Symbol.for('adigo.test.form-field-feedback')]`;
const reactUrl = import.meta.resolve('react');
const stub = source => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === '../fields/ProductFormInput') return { url: new URL('../fields/ProductFormInput.tsx', context.parentURL).href, shortCircuit: true };
    if (specifier === 'react-native') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const View = ({children}) => createElement('div', null, children);
      export const Text = ({children}) => createElement('span', null, children);`);
    if (specifier === '@/components/common' || specifier === './ProductNumericInput') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const Input = props => { ${state}.input = props; return createElement('span', null, props.error); };
      export const ProductNumericInput = Input;`);
    if (specifier === '@/components/common/Input/SheetTextInput') return stub('export const SheetTextInput = () => null;');
    if (specifier === '../fields/ProductDescriptionEditor') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const ProductDescriptionEditor = props => { ${state}.description = props; return createElement('span', null, props.error); };`);
    if (specifier === '../shared/ProductSection') return stub('export const ProductSection = ({children}) => children;');
    if (specifier === '../category/ProductCategoryPicker') return stub('export const ProductCategoryPicker = () => null;');
    if (specifier === '../fields/ProductLookupField') return stub('export const ProductLookupField = () => null;');
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!/\/(ProductFormInput|ProductBasicSection)\.tsx$/.test(url)) return next(url, context);
    return { format: 'module', shortCircuit: true, source: ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText };
  },
});
const { ProductFormInput } = await import('../../src/features/seller/products/components/fields/ProductFormInput.tsx');
const { ProductBasicSection } = await import('../../src/features/seller/products/components/editor/ProductBasicSection.tsx');
const config = { maxNameLength: 20, maxImages: 9, maxAxes: 2, maxSkus: 100 };
const schema = { categoryId: 'c', canCreateProduct: true, hasInputFields: true, fields: [] };

function setup(t, path, code = 'INVALID_VALUE') {
  globalThis[key] = {};
  const form = createFormControl({ defaultValues: newProductDraft('c') });
  const unsubscribe = form.subscribe({ formState: { values: true }, callback() {} });
  t.after(() => { unsubscribe(); delete globalThis[key]; });
  const editor = { config, schema, disabled: false, resetVersion: 0, issues: [{ fieldPath: path, code, message: 'Lỗi cũ' }] };
  const render = (component, props) => renderToStaticMarkup(createElement(FormProvider, form,
    createElement(ProductEditorContext.Provider, { value: editor }, createElement(component, props))));
  return { form, render, captures: globalThis[key] };
}

for (const [path, invalid, valid] of [
  ['name', '   ', 'Gà hữu cơ'],
  ['skus.0.price', -1, 150000],
  ['skus.0.initialStock', -1, 0],
  ['skus.0.discountPercent', 100, 10],
  ['shipping.weight', -1, 1.5],
  ['shipping.lengthCm', -1, 20],
  ['skus.0.shippingOverride.lengthCm', -1, 20],
]) test(`${path} validates its current value with the real form input handler`, t => {
  const { form, render, captures } = setup(t, path);
  if (path.includes('shippingOverride')) form.setValue('skus.0.shippingOverride', { weight: 1, weightUnit: 'kg' });
  const props = { name: path, label: 'Trường nhập', numeric: path !== 'name' };
  render(ProductFormInput, props);
  const change = value => path === 'name' ? captures.input.onChangeText(value) : captures.input.onChange(value);
  change(invalid);
  render(ProductFormInput, props);
  assert.ok(captures.input.error);
  change(valid);
  render(ProductFormInput, props);
  assert.equal(captures.input.error, undefined);
  assert.equal(form.getValues(path), valid);
});

test('the basic information description clears its own error without refreshing parent issues', t => {
  const { render, captures } = setup(t, 'description');
  render(ProductBasicSection);
  assert.ok(captures.description.error);
  captures.description.onChange('<p><br></p>');
  render(ProductBasicSection);
  assert.ok(captures.description.error);
  captures.description.onChange('<p>Gà organic</p>');
  render(ProductBasicSection);
  assert.equal(captures.description.error, undefined);
});

for (const [path, invalid, valid] of [
  ['mediaIds', [], ['photo']],
  ['categoryId', undefined, 'c'],
  ['shipping.serviceIds', [], ['delivery']],
]) test(`${path} clears after a programmatic selection through setValue`, t => {
  const { form, render } = setup(t, path);
  if (path === 'shipping.serviceIds') form.setValue('shipping.logisticsMode', 'CUSTOM');
  function Feedback() { return createElement('span', null, useProductFieldError(path)); }
  form.setValue(path, invalid);
  assert.notEqual(render(Feedback), '<span></span>');
  form.setValue(path, valid);
  assert.equal(render(Feedback), '<span></span>');
});

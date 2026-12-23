import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { useForm, useFormContext, useWatch } from 'react-hook-form';
import { useProductEditor } from '../../src/features/seller/products/contexts/product-editor-context.ts';

registerHooks({ load(url, context, next) {
  if (!url.endsWith('/ProductEditorSheetScope.tsx')) return next(url, context);
  const { outputText } = ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return { format: 'module', source: outputText, shortCircuit: true };
} });
const { ProductEditorSheetScope } = await import('../../src/features/seller/products/components/shared/ProductEditorSheetScope.tsx');

test('SKU sheets restore the original form and editor context after portal content moves to a separate tree', () => {
  let originalForm;
  const editor = { images: [{ id: 'photo', uri: 'file:///chicken.jpg' }] };
  function SourceForm() {
    originalForm = useForm({ defaultValues: { skus: [{ id: 'half', price: 150000, imageId: 'photo' }] } });
    return null;
  }
  renderToStaticMarkup(createElement(SourceForm));
  function SheetContent() {
    const { control, setValue } = useFormContext();
    const sku = useWatch({ control, name: 'skus.0' });
    assert.equal(control, originalForm.control);
    assert.equal(setValue, originalForm.setValue);
    assert.equal(useProductEditor(), editor);
    return createElement('span', null, `${sku.id}:${sku.price}:${sku.imageId}`);
  }
  assert.throws(() => renderToStaticMarkup(createElement(SheetContent)), /control|null/);
  const inSheet = child => createElement(ProductEditorSheetScope, { form: originalForm, editor }, child);
  assert.equal(renderToStaticMarkup(inSheet(createElement(SheetContent))), '<span>half:150000:photo</span>');
  // A second portal (the image selector) must re-provide the same instances too.
  assert.equal(renderToStaticMarkup(inSheet(inSheet(createElement(SheetContent)))), '<span>half:150000:photo</span>');
});

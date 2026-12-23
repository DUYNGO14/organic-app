import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Only adapt native visual leaves; the components and their data helpers stay real.
const native = new URL('./presentation-native', import.meta.url).href;
const leaves = new URL('./presentation-leaves', import.meta.url).href;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'react-native') return { url: native, shortCircuit: true };
    if (/\/(ProductThumbnail|ProductGallery|ProductDescriptionDisplay|ProductSkuPriceDisplay)$/.test(specifier)) {
      return { url: leaves, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url === native) return { format: 'module', shortCircuit: true, source: `
      import { createElement } from 'react';
      const Block = ({ children }) => createElement('div', null, children);
      export const View = Block, Text = Block, ScrollView = Block, Pressable = Block;
    ` };
    if (url === leaves) return { format: 'module', shortCircuit: true, source: `
      import { createElement } from 'react';
      export const ProductThumbnail = ({ uri }) => createElement('img', { src: uri });
      export const ProductGallery = ({ images, selectedId }) => createElement('img', { src: images.find(image => image.id === selectedId)?.uri });
      export const ProductDescriptionDisplay = ({ html }) => createElement('p', null, html);
      export const ProductSkuPriceDisplay = ({ sku }) => createElement('span', null, 'sku-price:' + sku.price);
    ` };
    if (!/\/(ProductSkuIdentity|ProductPreviewContent|SellerProductDetailContent)\.tsx$/.test(url)) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: 'module', source: outputText, shortCircuit: true };
  },
});

const { ProductSkuIdentity } = await import('../../src/features/seller/products/components/skus/ProductSkuIdentity.tsx');
const { ProductPreviewContent } = await import('../../src/features/seller/products/components/preview/ProductPreviewContent.tsx');
const { SellerProductDetailContent } = await import('../../src/features/seller/products/components/detail/SellerProductDetailContent.tsx');
const render = (component, props) => renderToStaticMarkup(createElement(component, props));

test('SKU identity renders supplied classification and photo outside form and editor providers', () => {
  const html = render(ProductSkuIdentity, {
    index: 1, imageUri: 'file:///half.jpg',
    choices: [{ id: 'portion', name: 'Quy cách', label: 'Nửa con' }],
  });
  assert.match(html, /PHÂN LOẠI 2/);
  assert.match(html, /Quy cách/);
  assert.match(html, /Nửa con/);
  assert.match(html, /src="file:\/\/\/half.jpg"/);
  const changed = render(ProductSkuIdentity, { index: 0, choices: [{ id: 'portion', name: 'Quy cách', label: 'Nguyên con' }] });
  assert.match(changed, /Nguyên con/);
  assert.doesNotMatch(changed, /Nửa con|half.jpg/);
});

const props = {
  draft: {
    name: 'Gà sạch', description: 'Gà nuôi tự nhiên', attributes: [],
    variantAxes: [{ id: 'portion', name: 'Quy cách', options: [{ id: 'half', label: 'Nửa con' }] }],
    skus: [{ id: 'sku-half', optionIds: ['half'], active: true, price: 150000, discountPercent: 10, initialStock: 12, imageId: 'half-photo' }],
  },
  images: [{ id: 'cover', uri: 'file:///cover.jpg' }, { id: 'half-photo', uri: 'file:///half.jpg' }],
};

test('preview renders draft photo, discount and stock outside form and editor providers', () => {
  const html = render(ProductPreviewContent, props);
  for (const text of ['Gà sạch', 'Gà nuôi tự nhiên', 'Nửa con', '135.000 đ', '150.000 đ', '-10%', 'Có sẵn: 12']) {
    assert.ok(html.includes(text), `Missing ${text}`);
  }
  assert.match(html, /src="file:\/\/\/half.jpg"/);
});

test('preview prioritizes matching server inventory including zero and preserves draft fallback', () => {
  const html = render(ProductPreviewContent, { ...props, inventory: [{ skuId: 'sku-half', onHand: 0 }] });
  assert.match(html, /Có sẵn: 0/);
  assert.doesNotMatch(html, /Có sẵn: 12/);
  const fallback = render(ProductPreviewContent, { ...props, inventory: [{ skuId: 'other', onHand: 99 }] });
  assert.match(fallback, /Có sẵn: 12/);
});

test('preview and saved detail preserve existing single-axis choices', () => {
  const labels = ['Gà nguyên con – Gà mái', 'Gà nguyên con – Gà trống', 'Gà làm sạch – Nguyên con', 'Gà làm sạch – Nửa con'];
  const axis = { id: 'type', name: 'Loại sản phẩm', options: labels.map((label, index) => ({ id: `choice-${index}`, label })) };
  const draft = { ...props.draft, mediaIds: ['cover'], variantAxes: [axis], skus: labels.map((_, index) => ({ id: `sku-${index}`, optionIds: [`choice-${index}`], active: true, price: 100000 + index, initialStock: index })) };
  const preview = render(ProductPreviewContent, { ...props, draft });
  const detail = render(SellerProductDetailContent, { product: { workingRevision: draft, inventory: [], moderationStatus: 'DRAFT', saleStatus: 'INACTIVE' } });
  for (const html of [preview, detail]) {
    for (const label of labels) assert.equal(html.split(label).length - 1, 1);
    assert.doesNotMatch(html, /Gà mái \/|Gà trống \//);
  }
});

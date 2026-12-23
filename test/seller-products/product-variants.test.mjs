import test from 'node:test';
import assert from 'node:assert/strict';
import { addVariantOption, validateVariantDraft } from '../../src/features/seller/products/utils/product-variant-draft.ts';
import { draftPayload, newProductDraft, reconcileSkus } from '../../src/features/seller/products/utils/product-draft.ts';
import { skuChoices, skuImageSelection } from '../../src/features/seller/products/utils/product-sku-display.ts';
const axis = { id: 'axis-pack', name: 'Quy cách đóng gói', options: [{ id: '250g', label: 'Gói 250g' }] };

test('SKU identity retains each group name even when option IDs are stored in a different order', () => {
  const second = { id: 'type', name: 'Loại', options: [{ id: 'clean', label: 'Đã làm sạch' }] };
  const sku = { id: 'sku', optionIds: ['clean', '250g'], active: true };
  assert.deepEqual(skuChoices([axis, second], sku), [
    { id: 'axis-pack', name: 'Quy cách đóng gói', label: 'Gói 250g' },
    { id: 'type', name: 'Loại', label: 'Đã làm sạch' },
  ]);
});

test('selected SKU image follows its media ID when gallery order changes', () => {
  const images = [{ id: 'a', uri: 'file:///a.jpg' }, { id: 'b', uri: 'file:///b.jpg' }];
  assert.equal(skuImageSelection(images, 'b').uri, 'file:///b.jpg');
  assert.equal(skuImageSelection(images, 'b').label, 'Ảnh sản phẩm 2');
  assert.equal(skuImageSelection([...images].reverse(), 'b').uri, 'file:///b.jpg');
  assert.equal(skuImageSelection([...images].reverse(), 'b').label, 'Ảnh sản phẩm 1 · Ảnh bìa');
});

test('shared image previews the current cover and a removed custom image never shows the wrong photo', () => {
  const images = [{ id: 'a', uri: 'file:///a.jpg' }];
  assert.deepEqual(skuImageSelection(images), { uri: 'file:///a.jpg', label: 'Dùng ảnh chung', shared: true });
  assert.deepEqual(skuImageSelection(images, 'deleted'), { uri: undefined, label: 'Ảnh không còn trong thư viện', shared: false });
  assert.equal(skuImageSelection([]).uri, undefined);
});

test('whole and half cleaned chicken save as two choices with separate prices and stocks', () => {
  const chicken = { id: 'chicken', name: 'Gà đã làm sạch', options: [
    { id: 'whole', label: 'Nguyên 1 con' }, { id: 'half', label: 'Nửa con' },
  ] };
  const skus = reconcileSkus([chicken], [], 100).map((sku, index) => ({
    ...sku, price: index ? 150000 : 290000, initialStock: index ? 20 : 10,
  }));
  const payload = draftPayload({ ...newProductDraft(), variantAxes: [chicken], skus });
  assert.deepEqual(payload.skus.map(sku => ({ options: sku.optionIds, price: sku.price, stock: sku.initialStock })), [
    { options: ['whole'], price: 290000, stock: 10 },
    { options: ['half'], price: 150000, stock: 20 },
  ]);
});
test('adding a staged option preserves existing IDs and does not mutate the original axis', () => {
  const next = addVariantOption(axis, ' Gói 500g ');
  assert.equal(axis.options.length, 1); assert.equal(next.id, 'axis-pack'); assert.equal(next.options[0].id, '250g'); assert.equal(next.options[1].label, 'Gói 500g');
});
test('blank and duplicate option labels are rejected after normalization', () => {
  assert.throws(() => addVariantOption(axis, ' ')); assert.throws(() => addVariantOption(axis, ' gói   250g '));
});
test('confirmation checks group names, minimum choices and actual backend limits', () => {
  assert.equal(validateVariantDraft([axis], 3, 100), undefined);
  assert.ok(validateVariantDraft([{ ...axis, options: [] }], 3, 100));
  assert.ok(validateVariantDraft([axis, { ...axis, id: 'second' }], 3, 100));
  const second = { id: 'second', name: 'Loại hộp', options: [{ id: 'x', label: 'X' }, { id: 'y', label: 'Y' }] };
  assert.ok(validateVariantDraft([axis, second], 1, 100)); assert.ok(validateVariantDraft([axis, second], 3, 1));
});
test('confirming extra choices retains price and SKU identity of unaffected combinations', () => {
  const next = addVariantOption(axis, 'Gói 500g');
  const rows = reconcileSkus([next], [{ id: 'sku250', optionIds: ['250g'], price: 45000, active: true }], 100);
  assert.equal(rows[0].id, 'sku250'); assert.equal(rows[0].price, 45000); assert.equal(rows.length, 2);
});

test('two groups create four independently editable SKUs and renaming choices retains their information', () => {
  const first = addVariantOption(axis, 'Gói 500g');
  const second = { id: 'type', name: 'Loại', options: [{ id: 'whole', label: 'Nguyên con' }, { id: 'cleaned', label: 'Đã làm' }] };
  const rows = reconcileSkus([first, second], [], 100).map((sku, index) => ({
    ...sku, price: 100000 + index * 10000, initialStock: index + 1, discountPercent: index,
    sellerSku: `CHICKEN-${index}`, imageId: `photo-${index}`,
  }));
  assert.equal(rows.length, 4);
  assert.equal(new Set(rows.map(sku => [...sku.optionIds].sort().join('/'))).size, 4);
  const renamed = { ...first, name: 'Khối lượng', options: first.options.map(option => ({ ...option, label: `${option.label} mới` })) };
  const next = reconcileSkus([renamed, second], rows, 100);
  assert.deepEqual(next, rows);
  next[0] = { ...next[0], price: 99999 };
  assert.equal(next[1].price, 110000);
  assert.equal(rows[0].price, 100000);
});

test('edited options reject duplicate names and enforce web name limits at confirmation', () => {
  const duplicate = { ...axis, options: [...axis.options, { id: 'other', label: ' gói   250g ' }] };
  assert.ok(validateVariantDraft([duplicate], 3, 100));
  assert.ok(validateVariantDraft([{ ...axis, name: 'a'.repeat(81) }], 3, 100));
  assert.ok(validateVariantDraft([{ ...axis, options: [{ id: 'long', label: 'a'.repeat(51) }] }], 3, 100));
});

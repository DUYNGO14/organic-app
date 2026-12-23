import test from 'node:test';
import assert from 'node:assert/strict';
import { previewAttributeRows, previewSkuPrice } from '../../src/features/seller/products/utils/product-preview.ts';

test('preview uses the selected SKU price and discount without inventing a missing price', () => {
  assert.equal(previewSkuPrice({ price: 290000, discountPercent: 10 }), 261000);
  assert.equal(previewSkuPrice({ price: 150000 }), 150000);
  assert.equal(previewSkuPrice({}), undefined);
  assert.equal(previewSkuPrice(undefined), undefined);
});

test('preview formats entered attributes and excludes media and private compliance documents', () => {
  const fields = [
    { fieldId: 'origin', field: { name: 'Xuất xứ', dataType: 'SELECT', options: [{ id: 'vn', label: 'Việt Nam' }] } },
    { fieldId: 'organic', field: { name: 'Hữu cơ', dataType: 'BOOLEAN', options: [] } },
    { fieldId: 'weight', field: { name: 'Khối lượng', dataType: 'NUMBER_WITH_UNIT', options: [], unitConfig: { units: [{ code: 'kg', symbol: 'kg' }] } } },
    { fieldId: 'file', field: { name: 'Giấy phép', dataType: 'FILE', options: [] } },
  ];
  const draft = { attributes: [
    { fieldId: 'origin', value: 'vn' }, { fieldId: 'organic', value: false },
    { fieldId: 'weight', value: { amount: 0.75, unit: 'kg' } }, { fieldId: 'file', value: 'private-media-id' },
  ], compliance: [{ fieldId: 'file', value: 'private-document' }] };
  assert.deepEqual(previewAttributeRows(draft, fields), [
    { id: 'origin', label: 'Xuất xứ', value: 'Việt Nam' },
    { id: 'organic', label: 'Hữu cơ', value: 'Không' },
    { id: 'weight', label: 'Khối lượng', value: '0.75 kg' },
  ]);
});

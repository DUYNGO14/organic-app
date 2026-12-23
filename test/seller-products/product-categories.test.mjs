import test from 'node:test';
import assert from 'node:assert/strict';
import { visibleProductCategories, canSelectProductCategory, categoryAncestorIds, initialCategoryExpansion, productCategoryTreeRows } from '../../src/features/seller/products/utils/product-categories.ts';
const categories = [
  { id: 'root', name: 'Thực phẩm', path: ['Thực phẩm'], isLeaf: false, canCreateProduct: false },
  { id: 'chicken', name: 'Thịt gà', path: ['Thực phẩm', 'Thịt gà'], isLeaf: true, canCreateProduct: true },
  { id: 'unconfigured', name: 'Cá', path: ['Thực phẩm', 'Cá'], isLeaf: true, canCreateProduct: true, hasInputFields: false },
];
test('category browser retains parent and unconfigured categories from API', () => {
  assert.equal(visibleProductCategories(categories, '').length, 3);
  assert.equal(canSelectProductCategory(categories[0]), false);
  assert.equal(canSelectProductCategory(categories[1]), true);
  assert.equal(canSelectProductCategory(categories[2]), false);
});

const tree = [
  { id: 'chicken', parentId: 'fresh', name: 'Thịt gà', path: ['Thực phẩm', 'Tươi sống', 'Thịt gà'], isLeaf: true, canCreateProduct: true },
  { id: 'root', parentId: null, name: 'Thực phẩm', path: ['Thực phẩm'], isLeaf: false, canCreateProduct: false },
  { id: 'unavailable', parentId: 'root', name: 'Thảo mộc', path: ['Thực phẩm', 'Thảo mộc'], isLeaf: true, canCreateProduct: true, hasInputFields: false },
  { id: 'fresh', parentId: 'root', name: 'Tươi sống', path: ['Thực phẩm', 'Tươi sống'], isLeaf: false, canCreateProduct: false },
];

test('browser follows parent IDs regardless of API order and hides collapsed descendants', () => {
  const expanded = initialCategoryExpansion(tree);
  assert.deepEqual(productCategoryTreeRows(tree, expanded).map(row => [row.category.id, row.depth]), [['root', 0], ['fresh', 1], ['unavailable', 1]]);
  expanded.add('fresh');
  assert.deepEqual(productCategoryTreeRows(tree, expanded).map(row => row.category.id), ['root', 'fresh', 'chicken', 'unavailable']);
  expanded.delete('root');
  assert.deepEqual(productCategoryTreeRows(tree, expanded).map(row => row.category.id), ['root']);
});

test('reopening an existing category expands its ancestors without changing the selection', () => {
  assert.deepEqual(categoryAncestorIds(tree, 'chicken'), ['root', 'fresh']);
  const rows = productCategoryTreeRows(tree, initialCategoryExpansion(tree, 'chicken'));
  assert.ok(rows.some(row => row.category.id === 'chicken' && row.depth === 2));
  assert.equal(rows.find(row => row.category.id === 'fresh').childCount, 1);
});

test('global search finds collapsed categories without accents and preserves unavailable results', () => {
  const rows = productCategoryTreeRows(tree, new Set(), 'thit ga');
  assert.deepEqual(rows.map(row => row.category.id), ['chicken']);
  assert.equal(rows[0].searchResult, true); assert.equal(rows[0].depth, 0);
  const unavailable = productCategoryTreeRows(tree, new Set(), 'thao moc')[0];
  assert.equal(canSelectProductCategory(unavailable.category), false);
});

test('orphaned and cyclic API nodes remain reachable without infinite recursion or duplicate rows', () => {
  const malformed = [
    { ...tree[0], id: 'orphan', parentId: 'missing' },
    { ...tree[3], id: 'a', parentId: 'b' },
    { ...tree[3], id: 'b', parentId: 'a' },
  ];
  const rows = productCategoryTreeRows(malformed, new Set(['a', 'b']));
  assert.deepEqual(new Set(rows.map(row => row.category.id)), new Set(['orphan', 'a', 'b']));
  assert.equal(rows.length, 3);
  assert.deepEqual(categoryAncestorIds(malformed, 'a'), ['b']);
});
test('search matches category names without accents and works with an empty path', () => {
  assert.deepEqual(visibleProductCategories(categories, 'thit ga').map(c => c.id), ['chicken']);
  assert.equal(visibleProductCategories([{ ...categories[1], path: [] }], 'GÀ')[0].id, 'chicken');
});

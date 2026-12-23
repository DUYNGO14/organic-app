import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const key = Symbol.for('adigo.test.category-browser');
const state = `globalThis[Symbol.for('adigo.test.category-browser')]`;
const reactUrl = import.meta.resolve('react');
const stub = source => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === './ProductCategoryRow') return { url: new URL('./ProductCategoryRow.tsx', context.parentURL).href, shortCircuit: true };
    if (specifier === 'react-native') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const View = ({children}) => createElement('div', null, children);
      export const Text = ({children}) => createElement('span', null, children);
      export const ActivityIndicator = () => createElement('span', null, 'loading');
      export const Pressable = props => { ${state}.buttons.push(props); return createElement('button', {disabled:props.disabled}, props.children); };`);
    if (specifier === 'lucide-react-native') return stub('const Icon=()=>null; export const Check=Icon, ChevronDown=Icon, ChevronRight=Icon, Folder=Icon, FolderOpen=Icon, LockKeyhole=Icon, SearchX=Icon;');
    if (specifier === '@/hooks/use-app-colors') return stub('export const useAppColors=()=>({});');
    if (specifier === '@/components/common') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const SearchInput = props => { ${state}.search = props; return createElement('input', {defaultValue:props.value}); };
      export const PrimaryBtn = props => { ${state}.buttons.push({...props, accessibilityLabel:props.title}); return createElement('button', null, props.title); };`);
    if (specifier === '../../hooks/use-seller-products') return stub(`export const useSellerCategories=()=>${state}.query;`);
    if (specifier === '@shopify/flash-list') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const FlashList = props => createElement('div', null, props.data.length ? props.data.map(item=>createElement('div', {key:props.keyExtractor(item)}, props.renderItem({item}))) : props.ListEmptyComponent);`);
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!/\/(ProductCategoryBrowser|ProductCategoryRow)\.tsx$/.test(url)) return next(url, context);
    return { format: 'module', shortCircuit: true, source: ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText };
  },
});
const { ProductCategoryBrowser } = await import('../../src/features/seller/products/components/category/ProductCategoryBrowser.tsx');
const { ProductCategoryRow } = await import('../../src/features/seller/products/components/category/ProductCategoryRow.tsx');
const categories = [
  { id:'root', parentId:null, name:'Thực phẩm', path:['Thực phẩm'], isLeaf:false, canCreateProduct:false },
  { id:'fresh', parentId:'root', name:'Tươi sống', path:['Thực phẩm','Tươi sống'], isLeaf:false, canCreateProduct:false },
  { id:'chicken', parentId:'fresh', name:'Thịt gà', path:['Thực phẩm','Tươi sống','Thịt gà'], isLeaf:true, canCreateProduct:true },
];
function setup(t, query = { data:categories, isSuccess:true }) {
  const captures = { query, buttons:[], selected:[] }; globalThis[key] = captures;
  t.after(()=>delete globalThis[key]);
  return captures;
}

test('existing category opens its path, marks the selected leaf and allows choosing it', t => {
  const captures = setup(t);
  const html = renderToStaticMarkup(createElement(ProductCategoryBrowser, {selectedId:'chicken', onSelect:id=>captures.selected.push(id)}));
  assert.match(html, /DANH MỤC HIỆN TẠI/); assert.match(html, /Thịt gà/);
  const group = captures.buttons.find(button=>button.accessibilityLabel?.startsWith('Tươi sống'));
  assert.equal(group.disabled, false); assert.equal(group.accessibilityState.expanded, true);
  group.onPress(); assert.deepEqual(captures.selected, []);
  const leaf = captures.buttons.find(button=>button.accessibilityLabel === 'Thịt gà');
  assert.equal(leaf.accessibilityState.selected, true); leaf.onPress();
  assert.deepEqual(captures.selected, ['chicken']);
});

test('unavailable leaf stays visible with disabled selection and plain language', t => {
  const captures = setup(t);
  const row = {category:{...categories[2], hasInputFields:false}, depth:2, childCount:0, expanded:false, searchResult:false};
  const html = renderToStaticMarkup(createElement(ProductCategoryRow, {row, selected:false, onPress:()=>assert.fail('unavailable')}));
  assert.match(html, /Chưa hỗ trợ đăng bán/); assert.doesNotMatch(html, /trường nhập liệu/);
  assert.equal(captures.buttons[0].disabled, true);
});

test('search result shows the parent context without repeating the leaf name in its path', t => {
  setup(t);
  const row = {category:categories[2], depth:0, childCount:0, expanded:false, searchResult:true};
  const html = renderToStaticMarkup(createElement(ProductCategoryRow, {row, selected:false, onPress(){}}));
  assert.match(html, /Thực phẩm › Tươi sống/);
  assert.equal(html.split('Thịt gà').length - 1, 1);
});

test('category fetch failure offers a working retry action', t => {
  let retries = 0;
  const captures = setup(t, {isError:true, refetch:()=>retries++});
  const html = renderToStaticMarkup(createElement(ProductCategoryBrowser, {onSelect(){}}));
  assert.match(html, /Không thể tải danh mục/);
  captures.buttons.find(button=>button.accessibilityLabel === 'Thử lại').onPress();
  assert.equal(retries, 1);
});

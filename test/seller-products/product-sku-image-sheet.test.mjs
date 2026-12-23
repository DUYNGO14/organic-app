import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFormControl, FormProvider } from 'react-hook-form';
import { ProductEditorContext } from '../../src/features/seller/products/contexts/product-editor-context.ts';

const key = Symbol.for('adigo.test.sku-image-sheet');
const state = `globalThis[Symbol.for('adigo.test.sku-image-sheet')]`;
const reactUrl = import.meta.resolve('react');
const stub = source => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'react' && context.parentURL?.endsWith('/ProductSkuImageField.tsx')) return stub(`export {useRef} from ${JSON.stringify(reactUrl)};
      import {useState as useActualState} from ${JSON.stringify(reactUrl)};
      export const useState = initial => {const [value,set]=useActualState(${state}.open ?? initial); return [value,next=>{${state}.transitions.push(next);set(next);}];};`);
    if (specifier === 'react-native') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const View=({children})=>createElement('div',null,children), Text=({children})=>createElement('span',null,children);
      export const Keyboard={dismiss:()=>${state}.keyboard++};
      export const Pressable=props=>{${state}.buttons.push(props);return createElement('button',{disabled:props.disabled},props.children);};`);
    if (specifier === 'lucide-react-native') return stub('const Icon=()=>null;export const Check=Icon,ChevronRight=Icon;');
    if (specifier === '@/hooks/use-app-colors') return stub('export const useAppColors=()=>({});');
    if (specifier === '@/components/common/BottomSheet') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const AppSheet=props=>{${state}.sheet=props;props.ref.current={dismiss:()=>${state}.dismissed++};return createElement('section',null,props.children);};`);
    if (specifier === '@gorhom/bottom-sheet') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const BottomSheetFlatList=props=>createElement('div',null,props.data.map(item=>createElement('div',{key:props.keyExtractor(item)},props.renderItem({item}))));`);
    if (specifier === '../media/ProductThumbnail') return stub('export const ProductThumbnail=()=>null;');
    if (specifier === './ProductSkuIdentity') return stub('export const ProductSkuIdentity=()=>null;');
    if (specifier === '../../hooks/use-product-field-error') return stub('export const useProductFieldError=()=>undefined;');
    if (specifier === '../shared/ProductEditorSheetScope') return {url:new URL('../shared/ProductEditorSheetScope.tsx',context.parentURL).href,shortCircuit:true};
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!/\/(ProductSkuImageField|ProductEditorSheetScope)\.tsx$/.test(url)) return next(url,context);
    return {format:'module',shortCircuit:true,source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{
      compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022},
    }).outputText};
  },
});
const {ProductSkuImageField}=await import('../../src/features/seller/products/components/skus/ProductSkuImageField.tsx');
function setup(t, open=true, disabled=false) {
  const captures={open,keyboard:0,dismissed:0,transitions:[],buttons:[]};globalThis[key]=captures;
  const draft={mediaIds:['cover','other'],variantAxes:[],skus:[
    {id:'one',imageId:'cover',price:150000,initialStock:12,sellerSku:'KEEP'},
    {id:'two',imageId:'cover',price:200000,initialStock:5},
  ]};
  const form=createFormControl({defaultValues:draft});
  const unsubscribe=form.subscribe({formState:{values:true},callback(){}});
  t.after(()=>{unsubscribe();delete globalThis[key];});
  const editor={images:[{id:'cover',uri:'file:///cover.jpg'},{id:'other',uri:'file:///other.jpg'}],disabled};
  const render=()=>renderToStaticMarkup(createElement(FormProvider,form,
    createElement(ProductEditorContext.Provider,{value:editor},createElement(ProductSkuImageField,{index:0}))));
  return {captures,form,render,draft};
}

test('image chooser uses push and choosing an existing photo changes only this SKU image ID',t=>{
  const {captures,form,render,draft}=setup(t);render();
  assert.equal(captures.sheet.stackBehavior,'push');
  captures.buttons.find(button=>button.accessibilityLabel==='Ảnh 2').onPress();
  assert.deepEqual(form.getValues(),{...draft,skus:[{...draft.skus[0],imageId:'other'},draft.skus[1]]});
  assert.equal(captures.dismissed,1);
});

test('shared image clears the SKU override without changing the uploaded gallery',t=>{
  const {captures,form,render}=setup(t);render();
  captures.buttons.find(button=>button.accessibilityLabel==='Dùng ảnh chung').onPress();
  assert.equal(form.getValues('skus.0.imageId'),undefined);
  assert.deepEqual(form.getValues('mediaIds'),['cover','other']);
  assert.equal(captures.dismissed,1);
});

test('dismissing the image sheet preserves every form value',t=>{
  const {captures,form,render,draft}=setup(t);render();
  captures.sheet.onDismiss();
  assert.deepEqual(captures.transitions,[false]);
  assert.deepEqual(form.getValues(),draft);
});

test('rapid repeated opening dismisses the keyboard and requests a single sheet only once',t=>{
  const {captures,render}=setup(t,false);render();
  const button=captures.buttons.find(button=>button.accessibilityLabel.startsWith('Chọn ảnh phân loại'));
  button.onPress();button.onPress();
  assert.equal(captures.keyboard,1);assert.deepEqual(captures.transitions,[true]);
});

test('disabled image field cannot open a chooser even if its handler is called',t=>{
  const {captures,render}=setup(t,false,true);render();
  const button=captures.buttons.find(button=>button.accessibilityLabel.startsWith('Chọn ảnh phân loại'));
  assert.equal(button.disabled,true);button.onPress();
  assert.equal(captures.keyboard,0);assert.deepEqual(captures.transitions,[]);
});

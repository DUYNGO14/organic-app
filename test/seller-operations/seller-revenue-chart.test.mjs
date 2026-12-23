import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const key = Symbol.for('adigo.test.seller-chart');
const state = `globalThis[Symbol.for('adigo.test.seller-chart')]`;
const reactUrl = import.meta.resolve('react');
const stub = source => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'react' && context.parentURL?.endsWith('/SellerRevenueChart.tsx')) return stub(`import {useState as actual} from ${JSON.stringify(reactUrl)};
      export const useState = initial => {const [value,set]=actual(typeof initial==='number'?320:${state}.selection);return [value,next=>{${state}.selection=next;set(next);}];};`);
    if (specifier === 'react-native') return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const View=({children})=>createElement('div',null,children),ScrollView=View,Text=({children})=>createElement('span',null,children);
      export const Pressable=props=>{${state}.buttons.push(props);return createElement('button',null,props.children);};`);
    if (specifier === '@/hooks/use-app-colors') return stub(`export const useAppColors=()=>({primary:'green',secondary:'lime',muted:'gray',border:'silver'});`);
    if (specifier === 'react-native-gifted-charts') return stub(`export const BarChart=props=>{${state}.chart=props;${state}.variant='bar';return null;};
      export const LineChart=props=>{${state}.chart=props;${state}.variant='line';return null;};`);
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.endsWith('/SellerRevenueChart.tsx')) return next(url, context);
    return { format:'module', shortCircuit:true, source:ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022},
    }).outputText };
  },
});
const { SellerRevenueChart } = await import('../../src/features/seller/analytics/components/SellerRevenueChart.tsx');
const points = [{key:'first',label:'01/12',from:1,to:2,value:150000,orderCount:2}, {key:'second',label:'02/12',from:2,to:3,value:300000,orderCount:3}];
function setup(t, variant='bar') {
  const captures={buttons:[],selected:[]};globalThis[key]=captures;
  t.after(()=>delete globalThis[key]);
  const render=(data=points)=>{captures.buttons=[];return renderToStaticMarkup(createElement(SellerRevenueChart,{points:data,variant,onSelect:point=>captures.selected.push(point)}));};
  return {captures,render};
}

for (const variant of ['bar','line']) test(`${variant}: native chart data and accessible controls select the correct order cohort`,t=>{
  const {captures,render}=setup(t,variant);render();
  assert.equal(captures.variant,variant);
  assert.deepEqual(captures.chart.data.map(point=>point.value),[150000,300000]);
  captures.chart.data[1].onPress();
  assert.match(render(),/300\.000/);
  captures.buttons.find(button=>!button.accessibilityLabel).onPress();
  assert.deepEqual(captures.selected,[points[1]]);
  assert.ok(captures.buttons.some(button=>button.accessibilityLabel?.includes('3 đơn')));
});

test('selection cannot leak into another period and zero-only periods show a readable empty state',t=>{
  const {captures,render}=setup(t);render();captures.chart.data[0].onPress();
  assert.match(render(),/Xem đơn liên quan/);
  assert.doesNotMatch(render(points.map(point=>({...point,key:`new-${point.key}`}))),/Xem đơn liên quan/);
  const html=render(points.map(point=>({...point,value:0,orderCount:0})));
  assert.match(html,/Chưa có doanh thu/);
});

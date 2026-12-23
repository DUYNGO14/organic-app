import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import ts from 'typescript';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const key=Symbol.for('adigo.test.app-sheet-stack');
const state=`globalThis[Symbol.for('adigo.test.app-sheet-stack')]`;
const reactUrl=import.meta.resolve('react');
const stub=source=>({url:`data:text/javascript,${encodeURIComponent(source)}`,shortCircuit:true});
registerHooks({
  resolve(specifier,context,next) {
    if(specifier==='react-native')return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      export const View=({children})=>createElement('div',null,children),Text=View,Pressable=View;
      export const Platform={OS:'android'},StyleSheet={absoluteFillObject:{}},Keyboard={dismiss(){${state}.keyboardDismissals=(${state}.keyboardDismissals??0)+1;},isVisible:()=>${state}.keyboardVisible??false};`);
    if(specifier==='@gorhom/bottom-sheet')return stub(`import {createElement} from ${JSON.stringify(reactUrl)};
      const Base=({children})=>createElement('div',null,children);
      export default Base;export const BottomSheetView=Base,BottomSheetBackdrop=Base;
      export const BottomSheetModal=props=>{${state}.modals.push(props);props.ref.current={dismiss:()=>{${state}.nativeDismissals=(${state}.nativeDismissals??[]).concat(props);}};return createElement(Base,null,props.children);};`);
    if(specifier==='react-i18next')return stub('export const useTranslation=()=>({t:key=>key});');
    if(specifier==='@/components/common/Button')return stub('export const IconButton=()=>null;');
    if(specifier==='@/hooks/use-app-colors')return stub('export const useAppColors=()=>({});');
    if(specifier==='@/components/common/BottomSheet/use-bottom-sheet-back-handler')return stub(`export const useBottomSheetBackHandler=(callback,enabled)=>{${state}.backs=(${state}.backs??[]).concat({callback,enabled});};`);
    if(specifier==='@/lib/cn')return stub('export const cn=(...args)=>args.filter(Boolean).join(" ");');
    if(specifier==='expo-router')return stub('export const useIsFocused=()=>true;');
    if(specifier==='react-native-safe-area-context')return stub('export const useSafeAreaInsets=()=>({top:0,bottom:0});');
    if(specifier==='react-native-gesture-handler')return stub('export const NativeViewGestureHandler=({children})=>children;');
    if(specifier==='react-native-screens')return stub('export const FullWindowOverlay=({children})=>children;');
    if(specifier==='lucide-react-native')return stub('const Icon=()=>null;export const ChevronLeft=Icon,X=Icon;');
    return next(specifier,context);
  },
  load(url,context,next) {
    if(!url.endsWith('/BottomSheet/index.tsx'))return next(url,context);
    return {format:'module',shortCircuit:true,source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{
      compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022},
    }).outputText};
  },
});
const {AppSheet}=await import('../../src/components/common/BottomSheet/index.tsx');

test('shared wrapper passes push to the image modal and keeps dismissal callbacks independent',t=>{
  const captures={modals:[]};globalThis[key]=captures;t.after(()=>delete globalThis[key]);
  let parentClosed=0,childClosed=0;
  renderToStaticMarkup(createElement(AppSheet,{onDismiss:()=>parentClosed++,snapPoints:['90%']},
    createElement(AppSheet,{onDismiss:()=>childClosed++,stackBehavior:'push',snapPoints:['75%']},'images')));
  assert.equal(captures.modals.length,2);
  assert.equal(captures.modals[0].stackBehavior,undefined);
  assert.equal(captures.modals[1].stackBehavior,'push');
  captures.modals[1].onDismiss();captures.modals[1].onDismiss();
  assert.equal(childClosed,1);assert.equal(parentClosed,0);
  captures.modals[0].onDismiss();assert.equal(parentClosed,1);
});

test('top sheet Back hides the keyboard first and then dismisses only the image modal',t=>{
  const captures={modals:[],keyboardVisible:true};globalThis[key]=captures;t.after(()=>delete globalThis[key]);
  renderToStaticMarkup(createElement(AppSheet,{onDismiss(){},snapPoints:['90%']},
    createElement(AppSheet,{onDismiss(){},stackBehavior:'push',snapPoints:['75%']},'images')));
  assert.equal(captures.backs.length,2);
  const childBack=captures.backs[1];assert.equal(childBack.enabled,true);
  childBack.callback();assert.equal(captures.keyboardDismissals,1);assert.equal(captures.nativeDismissals,undefined);
  captures.keyboardVisible=false;childBack.callback();
  assert.deepEqual(captures.nativeDismissals,[captures.modals[1]]);
  childBack.callback();assert.equal(captures.nativeDismissals.length,1);
});

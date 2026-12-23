import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const key = Symbol.for('adigo.test.save-feedback');
const stub = source => ({ url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true });
const state = `globalThis[Symbol.for('adigo.test.save-feedback')]`;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'react-native-toast-message') return stub(`export default {show: value => ${state}.events.push(['toast', value])};`);
    if (specifier === 'expo-router') return stub(`export const router = {
      dismissTo: path => ${state}.events.push(['list', path]),
      replace: path => ${state}.events.push(['detail', path])
    }; export const usePreventRemove = (enabled, callback) => { ${state}.guard = {enabled, callback}; return () => ${state}.events.push(['disable']); };`);
    if (specifier.endsWith('/use-product-save') || specifier === './use-product-save') return stub(`export const useProductSave = () => ({
      isPending: false, mutateAsync: async input => { ${state}.events.push(['save', input]);
        if (${state}.failure) throw new Error('server rejected'); return ${state}.result; }
    });`);
    if (specifier.endsWith('/use-product-logistics') || specifier === './use-product-logistics') return stub(`export const useProductLogistics = () => ({isSuccess:true, data:{}});`);
    if (specifier.endsWith('/use-seller-products') || specifier === './use-seller-products') return stub('export const useSellerProduct = () => ({});');
    if (specifier.endsWith('/utils/product-draft')) return stub('export const draftPayload = draft => draft; export const draftFromProduct = product => product;');
    if (specifier.endsWith('/utils/validate-product-draft')) return stub(`export const validateProductDraft = (_draft, _schema, _config, required) => { ${state}.required = required; return ${state}.invalid ? [{fieldPath:'name', message:'required'}] : []; };`);
    if (specifier.endsWith('/utils/product-logistics')) return stub('export const validateShippingOptions = () => [];');
    if (specifier.endsWith('/utils/product-error')) return stub(`export const productError = () => ({issues:[], code:'FAILED', message:'Server rejected'});`);
    return next(specifier, context);
  },
});
const { useProductEditorActions } = await import('../../src/features/seller/products/hooks/use-product-editor-actions.ts');
const { useProductExit } = await import('../../src/features/seller/products/hooks/use-product-exit.ts');

function setup(t, { status = 'saved', existing = false, failure = false, invalid = false, uploadBlocked = false, blockDuringValidation = false } = {}) {
  const events = [];
  globalThis[key] = { events, result: { status, product: { id: 'saved' }, error: new Error('submit rejected') }, failure, invalid, uploadBlocked };
  t.after(() => { delete globalThis[key]; });
  const form = { formState: { isDirty: true }, getValues: () => ({ name: 'Gà' }), trigger: async () => { if (blockDuringValidation) globalThis[key].uploadBlocked = true; return true; }, reset: () => events.push(['reset']) };
  let actions;
  function Probe() {
    actions = useProductEditorActions(form, {}, {}, existing ? { id: 'original' } : undefined, false, { requestConfirm: prompt => { globalThis[key].prompt = prompt; }, onIssues() {}, uploads: { isBlocked: () => globalThis[key].uploadBlocked, cancel() {} } });
    return null;
  }
  renderToStaticMarkup(createElement(Probe));
  return { events, actions };
}

for (const [name, options, submit, message] of [
  ['new draft', {}, false, 'Đã lưu bản nháp'],
  ['updated draft', { existing: true }, false, 'Đã cập nhật bản nháp'],
  ['submitted product', { status: 'submitted' }, true, 'Đã gửi sản phẩm duyệt'],
]) test(`${name} shows success and returns to the shop list after bypassing the unsaved form guard`, async t => {
  const { events, actions } = setup(t, options);
  await actions.save(submit);
  assert.equal(globalThis[key].required, true, 'draft and submit must both enforce required fields');
  assert.deepEqual(events.map(event => event[0]), ['save', 'reset', 'toast', 'disable', 'list']);
  assert.deepEqual(events[2][1], { type: 'success', text1: message });
  assert.equal(events.at(-1)[1], '/seller-products');
});

test('saved draft with rejected submission stays in the editor and reports partial success', async t => {
  const { events, actions } = setup(t, { status: 'saved-submit-failed' });
  await actions.save(true);
  assert.deepEqual(events.map(event => event[0]), ['save', 'toast']);
  assert.equal(events[1][1].type, 'info');
});

test('unchanged save shows information instead of a false update success and returns to the list', async t => {
  const { events, actions } = setup(t, { status: 'unchanged', existing: true });
  await actions.save(false);
  assert.deepEqual(events.find(event => event[0] === 'toast')[1], { type: 'info', text1: 'Không có thay đổi cần lưu' });
  assert.equal(events.at(-1)[1], '/seller-products');
});

for (const options of [{ failure: true }, { invalid: true }, { invalid: true, existing: true }]) test(`failed save or validation never navigates or reports success: ${JSON.stringify(options)}`, async t => {
  const { events, actions } = setup(t, options);
  await actions.save(false);
  assert.equal(globalThis[key].required, true);
  assert.ok(events.every(event => !['toast', 'list', 'detail', 'reset'].includes(event[0])));
});

test('explicitly opening a partially saved draft still goes to its detail screen', t => {
  const events = [];
  globalThis[key] = { events };
  t.after(() => { delete globalThis[key]; });
  let exit;
  function Probe() { exit = useProductExit(true, false, () => {}); return null; }
  renderToStaticMarkup(createElement(Probe));
  exit('partial');
  assert.deepEqual(events, [['disable'], ['detail', { pathname: '/seller-product-detail', params: { productId: 'partial' } }]]);
});

for (const submit of [false, true]) test(`unfinished uploads block persistence, including after async validation: submit=${submit}`, async t => {
  const { events, actions } = setup(t, { uploadBlocked: true });
  await actions.save(submit);
  assert.deepEqual(events, []);
  globalThis[key].uploadBlocked = false;
  actions.confirmSubmit();
  globalThis[key].uploadBlocked = true;
  await globalThis[key].prompt.onConfirm();
  assert.deepEqual(events, []);
});

test('an upload started while validation is pending cannot race a save', async t => {
  const { events, actions } = setup(t, { blockDuringValidation: true });
  await actions.save(false);
  assert.deepEqual(events, []);
});

test('leaving during upload asks confirmation and cancels only after the user confirms', t => {
  globalThis[key] = { events: [] };
  t.after(() => { delete globalThis[key]; });
  let prompt, cancelled = 0, repeated = 0;
  function Probe() { useProductExit(false, false, value => { prompt = value; }, { isBlocked: () => true, cancel: () => cancelled++ }); return null; }
  renderToStaticMarkup(createElement(Probe));
  assert.equal(globalThis[key].guard.enabled, true);
  globalThis[key].guard.callback({ repeat: () => repeated++ });
  assert.equal(cancelled, 0); assert.equal(repeated, 0);
  assert.match(prompt.message, /hủy/);
  prompt.onConfirm();
  assert.equal(cancelled, 1); assert.equal(repeated, 1);
});

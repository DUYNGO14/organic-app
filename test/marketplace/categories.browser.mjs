import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { connectBrowser, waitFor } from './cdp.mjs';

const b = await connectBrowser(), run = expression => b.evaluate(expression);
const root = `document.querySelector('[data-testid="category-discovery-screen"]')`;
let theme;
const tap = id => run(`${root}.querySelector('[data-testid="${id}"]').click()`);
const click = label => run(`(()=>{const n=[...document.querySelectorAll('[role="button"]')].find(n=>n.checkVisibility()&&(n.getAttribute('aria-label')===${JSON.stringify(label)}||n.textContent.trim()===${JSON.stringify(label)}));if(!n)throw new Error('Missing control');n.click()})()`);
const shot = async name => {
  await waitFor(b, `[...${root}.querySelectorAll('img')].filter(n=>{const r=n.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).every(n=>n.complete)`, 15000);
  await new Promise(resolve=>setTimeout(resolve,350));
  await b.screenshot(`dist/categories/${name}.png`);
};
try {
  await mkdir('dist/categories', { recursive: true });
  await b.send('Page.navigate', { url: 'http://localhost:8084/home' });
  await waitFor(b, `typeof __r!=='undefined'&&document.querySelector('[role="tab"]')!==null`, 60000);
  await run(`globalThis.categoryModules=n=>[...__r.getModules().values()].filter(m=>m.isInitialized).map(m=>m.publicModule?.exports).find(m=>m?.[n]);categoryModules('router').router.navigate('/categories')`);
  await waitFor(b, `${root}?.querySelector('[data-testid="category-feature-vegetables"]')!==null`, 20000);
  theme = await run(`categoryModules('useAppStore').useAppStore.getState().themeMode`);
  await run(`categoryModules('useAppStore').useAppStore.getState().setThemeMode('light')`);
  assert.equal(await run(`document.querySelectorAll('[data-testid="app-header"]').length`), 1);
  await shot('light');
  await tap('category-quick-fruits');
  assert.equal(await run(`${root}.querySelectorAll('[data-testid^="category-feature-"]').length`), 1);
  await tap('category-quick-all');
  await tap('category-feature-vegetables');
  await waitFor(b, `location.pathname==='/search/results'&&document.querySelectorAll('[data-testid^="search-result-"]').length===11`, 15000);
  assert.ok(await run(`location.search.includes('greens')&&location.search.includes('mushrooms')`));
  await run(`categoryModules('router').router.back()`);
  await waitFor(b, `location.pathname==='/categories'`, 10000);
  await click('Chọn nhóm danh mục');
  await waitFor(b, `document.querySelector('[aria-label="Chọn Combo bữa ăn"]')!==null`, 5000);
  await click('Chọn Combo bữa ăn');
  await tap('category-feature-combo');
  await waitFor(b, `location.pathname==='/search/results'&&document.querySelectorAll('[data-testid^="search-result-"]').length===1`, 15000);
  assert.ok(await run(`document.querySelector('[data-testid="search-result-tomato-salad-combo"]')!==null`));
  await run(`categoryModules('router').router.back()`);
  await waitFor(b, `location.pathname==='/categories'`, 10000);
  await tap('category-quick-all');
  await run(`categoryModules('useAppStore').useAppStore.getState().setThemeMode('dark')`);
  await b.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 844, deviceScaleFactor: 1, mobile: true });
  await shot('dark-320');
  assert.equal(await run(`document.documentElement.scrollWidth>innerWidth`), false);
  await tap('category-quick-family');
  assert.ok(await run(`${root}.innerText.includes('Danh mục đang được cập nhật')`));
  await tap('category-quick-electronics');
  await tap('category-feature-electronics');
  await waitFor(b, `location.pathname==='/search/results'&&document.querySelectorAll('[data-testid^="search-result-"]').length===2`, 15000);
  assert.deepEqual(b.errors, []);
  console.log('PASS: category mosaic, shared header/tabs, quick groups, picker, exact grouped result counts, combo, empty category, other departments, dark/320px.');
} finally {
  if (theme) await run(`categoryModules('useAppStore').useAppStore.getState().setThemeMode(${JSON.stringify(theme)})`).catch(()=>{});
  await b.send('Page.close').catch(()=>{}); b.close();
}

import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { connectBrowser, waitFor } from './cdp.mjs';

const b = await connectBrowser(), run = expression => b.evaluate(expression);
const root = `document.querySelector('[data-testid="shop-directory-screen"]')`;
let theme;
const click = label => run(`(()=>{const n=[...${root}.querySelectorAll('[role="button"]')].find(n=>n.getAttribute('aria-label')===${JSON.stringify(label)}||n.textContent.trim()===${JSON.stringify(label)});if(!n)throw new Error('Missing control');n.click()})()`);
const count = count => waitFor(b, `${root}.querySelector('[data-testid="shop-directory-count"]').textContent.includes('(${count})')`, 5000);
const shot = async name => {
  await waitFor(b, `[...${root}.querySelectorAll('img')].filter(n=>{const r=n.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).every(n=>n.complete)`, 15000);
  await new Promise(resolve => setTimeout(resolve, 300));
  await b.screenshot(`dist/shop-directory/${name}.png`);
};
try {
  await mkdir('dist/shop-directory', { recursive: true });
  await b.send('Page.navigate', { url: 'http://localhost:8084/home' });
  await waitFor(b, `typeof __r!=='undefined'&&document.querySelector('[role="tab"]')!==null`, 60000);
  await run(`globalThis.directoryModules=n=>[...__r.getModules().values()].filter(m=>m.isInitialized).map(m=>m.publicModule?.exports).find(m=>m?.[n])`);
  await run(`directoryModules('router').router.push('/shops')`);
  await waitFor(b, `${root}?.querySelector('[data-testid="shop-directory-dalat"]')!==null`, 20000);
  theme = await run(`directoryModules('useAppStore').useAppStore.getState().themeMode`);
  await run(`directoryModules('useAppStore').useAppStore.getState().setThemeMode('light')`);
  await count(6);
  await shot('light');
  await run(`${root}.querySelector('input').focus()`);
  await b.send('Input.insertText', { text: 'da lat' });
  await count(1);
  assert.ok(await run(`${root}.querySelector('[data-testid="shop-directory-dalat"]')!==null`));
  await click('Xóa tìm kiếm gian hàng');
  await click('Khu vực TP. Hồ Chí Minh');
  await count(2);
  assert.equal(await run(`${root}.querySelector('[data-testid="shop-directory-dalat"]')!==null`), false);
  await run(`${root}.querySelector('input').focus()`);
  await b.send('Input.insertText', { text: 'zzzz' });
  await count(0);
  await shot('empty');
  await click('Xóa bộ lọc');
  await count(6);
  await run(`${root}.querySelector('[data-testid="shop-directory-sort"]').click()`);
  assert.ok(await run(`${root}.innerText.includes('Đánh giá cao')`));
  await run(`directoryModules('useAppStore').useAppStore.getState().setThemeMode('dark')`);
  await b.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 844, deviceScaleFactor: 1, mobile: true });
  await shot('dark-320');
  assert.equal(await run(`document.documentElement.scrollWidth>innerWidth`), false);
  await click('Ghé thăm Nông Trại Xanh Đà Lạt');
  await waitFor(b, `location.pathname==='/shop/dalat'&&document.getElementById('shop-dalat')!==null`, 15000);
  assert.deepEqual(b.errors, []);
  console.log('PASS: directory counts, accent-insensitive search, region combinations, empty reset, sorting, shop links, light/dark and 320px.');
} finally {
  if(theme) await run(`directoryModules('useAppStore').useAppStore.getState().setThemeMode(${JSON.stringify(theme)})`).catch(()=>{});
  await b.send('Page.close').catch(()=>{});
  b.close();
}

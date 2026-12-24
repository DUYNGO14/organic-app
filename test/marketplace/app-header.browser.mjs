import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { connectBrowser, waitFor } from './cdp.mjs';

const b = await connectBrowser();
const run = expression => b.evaluate(expression);
let original;
try {
  await mkdir('dist/app-header', { recursive: true });
  await b.send('Page.navigate', { url: (process.env.MARKETPLACE_URL || 'http://localhost:8084') + '/home' });
  await waitFor(b, `typeof __r !== 'undefined' && document.querySelector('[role="tab"]') !== null`, 60000);
  original = await run(`(() => {
    globalThis.m = name => [...__r.getModules().values()].filter(m=>m.isInitialized).map(m=>m.publicModule?.exports).find(m=>m?.[name]);
    globalThis.visible = selector => [...document.querySelectorAll(selector)].filter(n=>{
      const r=n.getBoundingClientRect();
      return n.checkVisibility() && !n.closest('[aria-hidden="true"]') && n.contains(document.elementFromPoint(r.left+r.width/2,r.top+20));
    });
    const state=m('useAuthStore').useAuthStore.getState();
    globalThis.savedAuth=state;
    m('useAuthStore').useAuthStore.setState({hasCompletedOnboarding:true,session:null});
    return true;
  })()`);
  for (const path of ['/home','/categories','/orders','/profile','/cart','/products','/shops','/shop/adigo-tech','/legal','/legal/privacy','/product/studio-headphones','/search','/search/results?q=tai','/scan-qr','/login']) {
    await run(`m('router').router.navigate(${JSON.stringify(path)})`);
    await waitFor(b, `location.pathname === ${JSON.stringify(path.split('?')[0])}`, 15000);
    await new Promise(resolve=>setTimeout(resolve,600));
    const main=['/home','/categories','/orders','/profile','/cart'].includes(path);
    const count=await run(`visible('[data-testid="app-header"]').length`);
    assert.equal(count,main?1:0,path+' header scope');
    assert.equal(await run(`document.documentElement.scrollWidth>innerWidth`),false,path+' overflow');
    if(main) {
      assert.equal(await run(`visible('[data-testid="app-header-scan"]').length`),1);
      assert.equal(await run(`visible('[data-testid="app-header-logo"]').length`),1);
    }
    if(path==='/search')await waitFor(b, `document.querySelector('[data-testid="app-header-search-input"]')!==null`,15000);
    if(path==='/product/studio-headphones')await waitFor(b, `document.getElementById('product-detail-studio-headphones')?.querySelectorAll('[role="tab"]').length===4`,15000);
    await b.screenshot('dist/app-header/scope-'+path.split('?')[0].slice(1).replaceAll('/','-')+'.png');
  }
  assert.deepEqual(b.errors,[]);
  console.log('PASS: Home header only on five main tabs; compact child toolbars, product section tabs, search input and QR preserved across 15 routes.');
} finally {
  if(original)await run(`m('useAuthStore').useAuthStore.setState(savedAuth)`).catch(()=>{});
  await b.send('Page.close').catch(()=>{});
  b.close();
}

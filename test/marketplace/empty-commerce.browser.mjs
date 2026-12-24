import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { connectBrowser, waitFor } from './cdp.mjs';

const b=await connectBrowser(),run=expression=>b.evaluate(expression);
let saved=false;
const click=async label=>{
  await waitFor(b,`[...document.querySelectorAll('[role="button"],[role="tab"]')].some(n=>n.checkVisibility()&&!n.closest('[aria-hidden="true"]')&&(n.getAttribute('aria-label')===${JSON.stringify(label)}||n.textContent.trim()===${JSON.stringify(label)}))`,5000);
  await run(`(()=>{const n=[...document.querySelectorAll('[role="button"],[role="tab"]')].find(n=>n.checkVisibility()&&!n.closest('[aria-hidden="true"]')&&(n.getAttribute('aria-label')===${JSON.stringify(label)}||n.textContent.trim()===${JSON.stringify(label)}));n.click()})()`);
};
const route=async path=>{await run(`m('router').router.navigate(${JSON.stringify(path)})`);await waitFor(b,`location.pathname===${JSON.stringify(path)}`,10000);};
const shot=async name=>{await new Promise(r=>setTimeout(r,450));await b.screenshot(`dist/empty-commerce/${name}.png`);};
try{
  await mkdir('dist/empty-commerce',{recursive:true});
  await b.send('Page.navigate',{url:'http://localhost:8084/home'});
  await waitFor(b,`typeof __r!=='undefined'&&document.querySelector('[role="tab"]')!==null`,60000);
  await run(`globalThis.m=n=>[...__r.getModules().values()].filter(m=>m.isInitialized).map(m=>m.publicModule?.exports).find(m=>m?.[n]);globalThis.savedEmpty={auth:m('useAuthStore').useAuthStore.getState(),cart:m('useCartStore').useCartStore.getState(),orders:m('useDemoOrderStore').useDemoOrderStore.getState(),theme:m('useAppStore').useAppStore.getState().themeMode};m('useAuthStore').useAuthStore.getState().setSession({userId:'empty-new-buyer',userData:{name:'Khách mới'}});m('useCartStore').useCartStore.setState({lines:[],appliedVouchers:{product:null,shipping:null,shops:{}}});m('useAppStore').useAppStore.getState().setThemeMode('light')`);
  saved=true;
  await route('/cart');await waitFor(b,`document.querySelector('[data-testid="cart-empty"]')!==null`,20000);
  assert.equal(await run(`document.querySelector('[aria-label="Sửa giỏ hàng"]').getAttribute('aria-disabled')`),'true');
  assert.equal(await run(`document.querySelector('[data-testid="cart-purchase-bar"]')!==null`),false);
  await shot('cart-light');
  await click('Mua sắm ngay');await waitFor(b,`location.pathname==='/categories'`,10000);
  await route('/cart');
  await click('Thêm vào giỏ: Cà chua bi hữu cơ Đà Lạt 500g');
  await waitFor(b,`document.querySelector('[data-testid="cart-line-tomatoes"]')!==null`,10000);
  assert.equal(await run(`m('useCartStore').useCartStore.getState().lines.length`),1);
  await click('Sửa giỏ hàng');await click('Xóa Cà chua bi hữu cơ Đà Lạt 500g khỏi giỏ');
  await waitFor(b,`document.querySelector('[data-testid="cart-empty"]')!==null&&document.querySelector('[aria-label="Sửa giỏ hàng"]')!==null`,5000);
  await route('/orders');await waitFor(b,`document.querySelector('[data-testid="orders-empty"]')!==null`,10000);
  assert.equal(await run(`document.querySelector('[data-testid="purchase-order-search"]')!==null`),false);
  await new Promise(r=>setTimeout(r,4500));await shot('orders-light');
  await click('Khám phá sản phẩm');await waitFor(b,`location.pathname==='/categories'`,10000);
  await run(`(()=>{const p=m('catalogProducts').catalogProducts.find(p=>p.id==='tomatoes'),c=m('useCartStore').useCartStore;c.getState().addProduct(p);const line=c.getState().lines[0],o=m('useDemoOrderStore').useDemoOrderStore.getState();o.startCheckout([line],false);o.placeOrder({name:'Khách mới',phone:'912345678',address:'123 Nguyễn Trãi',ward:'',district:'',province:'TP. Hồ Chí Minh'},{},false);c.setState({lines:[]})})()`);
  await route('/orders');await waitFor(b,`document.querySelector('[data-testid^="purchase-order-THU-"]')!==null`,10000);
  assert.equal(await run(`document.querySelectorAll('[data-testid^="purchase-order-OVN-"]').length`),0);
  await run(`document.querySelector('[data-testid="purchase-filter-awaiting-receipt"]').click()`);
  await waitFor(b,`document.querySelector('[data-testid="orders-no-results"]')!==null`,5000);
  assert.equal(await run(`document.querySelector('[data-testid="orders-empty"]')!==null`),false);
  await click('Xem tất cả đơn');
  await run(`document.querySelector('[data-testid="purchase-order-search"]').focus()`);await b.send('Input.insertText',{text:'zzzz'});
  await waitFor(b,`document.querySelector('[data-testid="orders-no-results"]')?.innerText.includes('Không tìm thấy đơn hàng')`,5000);
  await click('Xem tất cả đơn');await waitFor(b,`document.querySelector('[data-testid^="purchase-order-THU-"]')!==null`,5000);
  await run(`m('useAuthStore').useAuthStore.getState().setSession({userId:'another-new-buyer',userData:{name:'Khách khác'}});m('useAppStore').useAppStore.getState().setThemeMode('dark')`);
  await b.send('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:true});
  await waitFor(b,`document.querySelector('[data-testid="orders-empty"]')!==null`,5000);await shot('orders-dark-320');
  await route('/cart');await shot('cart-dark-320');
  assert.equal(await run(`document.documentElement.scrollWidth>innerWidth`),false);
  await run(`m('useAuthStore').useAuthStore.getState().setSession(null)`);await route('/orders');
  assert.equal(await run(`document.querySelector('[data-testid="orders-empty"]')!==null`),false);
  assert.deepEqual(b.errors,[]);
  console.log('PASS: new buyer has no sample orders, cart empty/edit/reset/suggestion/CTA, first order, status/search empty distinctions, guest gate, dark/320px.');
}finally{
  if(saved)await run(`m('useAuthStore').useAuthStore.setState(savedEmpty.auth);m('useCartStore').useCartStore.setState(savedEmpty.cart);m('useDemoOrderStore').useDemoOrderStore.setState(savedEmpty.orders);m('useAppStore').useAppStore.getState().setThemeMode(savedEmpty.theme)`);
  await b.send('Page.close').catch(()=>{});b.close();
}

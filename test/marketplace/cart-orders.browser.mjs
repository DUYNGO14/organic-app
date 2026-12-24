import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { connectBrowser, waitFor } from './cdp.mjs';

const b=await connectBrowser(),run=expression=>b.evaluate(expression);
let saved=false;
const click=async label=>{
  await waitFor(b,`[...document.querySelectorAll('[role="button"],[role="checkbox"],[role="radio"]')].some(n=>n.checkVisibility()&&!n.closest('[aria-hidden="true"]')&&(n.getAttribute('aria-label')===${JSON.stringify(label)}||n.textContent.trim()===${JSON.stringify(label)}))`,5000);
  await run(`(()=>{const n=[...document.querySelectorAll('[role="button"],[role="checkbox"],[role="radio"]')].find(n=>n.checkVisibility()&&!n.closest('[aria-hidden="true"]')&&(n.getAttribute('aria-label')===${JSON.stringify(label)}||n.textContent.trim()===${JSON.stringify(label)}));n.click()})()`);
};
const tap=id=>run(`document.querySelector('[data-testid="${id}"]').click()`);
const selected=number=>waitFor(b,`m('useCartStore').useCartStore.getState().lines.filter(l=>l.selected).length===${number}`,5000);
const shot=async name=>{await new Promise(r=>setTimeout(r,450));await b.screenshot(`dist/cart-orders/${name}.png`);};
const totalMatches=async()=>{
  const expected=await run(`(()=>{const s=m('useCartStore').useCartStore.getState(),buyer=m('getVoucherBuyer').getVoucherBuyer();return m('getCartTotals').getCartTotals(s.lines.filter(l=>l.selected),s.appliedVouchers,'delivery',buyer).total.toLocaleString('vi-VN')+'đ'})()`);
  await waitFor(b,`document.querySelector('[data-testid="cart-total"]').textContent===${JSON.stringify(expected)}`,5000);
};
try{
  await mkdir('dist/cart-orders',{recursive:true});
  await b.send('Page.navigate',{url:'http://localhost:8084/home'});
  await waitFor(b,`typeof __r!=='undefined'&&document.querySelector('[role="tab"]')!==null`,60000);
  await run(`globalThis.m=n=>[...__r.getModules().values()].filter(m=>m.isInitialized).map(m=>m.publicModule?.exports).find(m=>m?.[n]);globalThis.savedCartOrders={auth:m('useAuthStore').useAuthStore.getState(),cart:m('useCartStore').useCartStore.getState(),wallet:m('useVoucherStore').useVoucherStore.getState(),orders:m('useDemoOrderStore').useDemoOrderStore.getState(),theme:m('useAppStore').useAppStore.getState().themeMode};m('useAuthStore').useAuthStore.getState().setSession({userId:'demo-repeat-buyer',userData:{name:'Khách thử'}});const c=m('useCartStore').useCartStore;c.setState({lines:[],appliedVouchers:{product:null,shipping:null,shops:{}}});for(const id of ['tomatoes','beef-tomatoes','eggs'])c.getState().addProduct(m('catalogProducts').catalogProducts.find(p=>p.id===id));const id=c.getState().saveAddress({name:'Nguyễn Văn A',phone:'912345678',address:'123 Nguyễn Trãi',ward:'Phường Bến Thành',district:'',province:'TP. Hồ Chí Minh'},true);c.getState().selectAddress(id);m('useAppStore').useAppStore.getState().setThemeMode('light');m('router').router.navigate('/cart')`);
  saved=true;
  await waitFor(b,`document.querySelector('[data-testid="cart-line-tomatoes"]')!==null`,20000);
  await click('Chọn tất cả sản phẩm');await selected(3);await totalMatches();
  await run(`document.querySelector('[data-testid="cart-line-tomatoes"] [aria-label="Tăng số lượng"]').click()`);
  await waitFor(b,`m('useCartStore').useCartStore.getState().lines.find(l=>l.product.id==='tomatoes').quantity===2`,5000);
  await run(`document.querySelector('[data-testid="cart-line-eggs"] [role="checkbox"]').click()`);await selected(2);await totalMatches();
  await run(`m('useVoucherStore').useVoucherStore.getState().switchBuyer('demo-repeat-buyer');m('useVoucherStore').useVoucherStore.setState({collectedIds:['dalat-10','rau-10'],usedIds:[]})`);
  await click('Voucher shop dalat');await click('DALAT10');await click('Đồng ý');
  await waitFor(b,`m('useCartStore').useCartStore.getState().appliedVouchers.shops?.dalat==='DALAT10'`,5000);await totalMatches();
  await click('Chọn voucher sàn và vận chuyển');await click('RAU10');await click('Đồng ý');await totalMatches();
  await shot('cart-light');
  await tap('cart-checkout');
  await click('Xác nhận điều khoản đặt hàng');await click('Đặt đơn thử');
  await waitFor(b,`location.pathname==='/orders'&&m('useDemoOrderStore').useDemoOrderStore.getState().orders.length>savedCartOrders.orders.orders.length`,15000);
  assert.deepEqual(await run(`m('useCartStore').useCartStore.getState().lines.map(l=>l.product.id)`),['eggs']);
  const placed=await run(`m('useDemoOrderStore').useDemoOrderStore.getState().orders[0].id`);
  await waitFor(b,`document.querySelector('[data-testid="purchase-order-${placed}"]')!==null`,10000);
  await new Promise(r=>setTimeout(r,4500));
  await shot('orders-light');
  await tap('purchase-filter-awaiting-receipt');await click('Theo dõi');
  await waitFor(b,`document.body.innerText.includes('Nguyễn Minh Khôi')`,10000);await click('Đóng chi tiết đơn hàng');
  await tap('purchase-filter-cancelled');await waitFor(b,`document.querySelector('[data-testid="purchase-orders-screen"]').innerText.includes('Chưa có đơn hàng phù hợp')`,5000);
  await click('Xem tất cả đơn');
  await run(`document.querySelector('[data-testid="purchase-order-search"]').focus()`);await b.send('Input.insertText',{text:'ca chua'});
  await waitFor(b,`document.querySelector('[data-testid="purchase-orders-screen"]').querySelectorAll('[data-testid^="purchase-order-OVN-"]').length===1`,5000);
  await click('Xóa tìm đơn hàng');await tap('purchase-filter-review');await click('Đánh giá');
  await waitFor(b,`document.querySelector('[role="radio"][aria-label^="5 sao"]')!==null`,5000);
  await run(`document.querySelector('[role="radio"][aria-label^="5 sao"]').click()`);await click('Gửi đánh giá');
  await waitFor(b,`document.querySelector('[data-testid="purchase-orders-screen"]').innerText.includes('Đánh giá của bạn')`,5000);
  await click('Chi tiết đơn OVN-261120-0954');await click('Đóng chi tiết đơn hàng');
  await new Promise(r=>setTimeout(r,4500));
  await run(`m('useAppStore').useAppStore.getState().setThemeMode('dark')`);
  await b.send('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:true});await shot('orders-dark-320');
  assert.equal(await run(`document.documentElement.scrollWidth>innerWidth`),false);
  await run(`m('router').router.navigate('/cart')`);await waitFor(b,`location.pathname==='/cart'`,10000);await shot('cart-dark-320');
  await click('Chọn tất cả sản phẩm');await click('Sửa giỏ hàng');await tap('cart-checkout');
  await waitFor(b,`m('useCartStore').useCartStore.getState().lines.length===0`,5000);
  assert.ok(await run(`document.querySelector('[data-testid="cart-purchase-bar"]')===null`));
  await run(`m('router').router.navigate('/orders')`);await waitFor(b,`location.pathname==='/orders'`,10000);
  await tap('purchase-filter-review');await click('Mua lại');
  await waitFor(b,`location.pathname==='/cart'||location.pathname.startsWith('/product/')`,10000);
  assert.deepEqual(b.errors,[]);
  console.log('PASS: grouped cart selection, quantities, shop/platform vouchers, exact totals, checkout, preserved unselected items, new order, tracking, status/search, reviews, bulk delete and dark/320px.');
}finally{
  if(saved){await run(`m('useAuthStore').useAuthStore.setState(savedCartOrders.auth);m('useCartStore').useCartStore.setState(savedCartOrders.cart);m('useDemoOrderStore').useDemoOrderStore.setState(savedCartOrders.orders);m('useAppStore').useAppStore.getState().setThemeMode(savedCartOrders.theme)`);await new Promise(r=>setTimeout(r,250));await run(`m('useVoucherStore').useVoucherStore.setState(savedCartOrders.wallet)`);}
  await b.send('Page.close').catch(()=>{});b.close();
}

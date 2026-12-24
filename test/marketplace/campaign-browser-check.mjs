import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { connectBrowser, waitFor } from './cdp.mjs';

const browser = await connectBrowser();
const base = process.env.MARKETPLACE_URL || 'http://localhost:8084';
const buyerId = `campaign-browser-${Date.now()}`;
await mkdir('dist/campaign-checks', { recursive: true });
const run = expression => browser.evaluate(expression);
const route = path => run(`fixtureModule('router').router.push(${JSON.stringify(path)})`);
const click = async label => {
  const expression = `(() => {
    const node = [...document.querySelectorAll('[role="button"],button,[role="checkbox"]')].find(node => node.checkVisibility()
      && !node.closest('[aria-hidden="true"]') && node.getAttribute('aria-disabled') !== 'true'
      && (node.getAttribute('aria-label') === ${JSON.stringify(label)} || node.textContent.trim() === ${JSON.stringify(label)}));
    if (!node) return false; node.scrollIntoView({block:'center'}); node.click(); return true;
  })()`;
  await waitFor(browser, expression, 15000);
  await new Promise(resolve => setTimeout(resolve, 350));
};
const screenshot = async name => {
  await new Promise(resolve => setTimeout(resolve, 700));
  await browser.screenshot(`dist/campaign-checks/${name}.png`);
};
try {
  void browser.send('Page.navigate', { url: `${base}/home` });
  await waitFor(browser, `document.querySelector('[role="tab"]') !== null`);
  await run(`(() => {
    globalThis.fixtureModule = name => [...__r.getModules().values()].filter(module => module.isInitialized)
      .map(module => module.publicModule?.exports).find(module => module?.[name]);
    fixtureModule('useAuthStore').useAuthStore.setState({hasCompletedOnboarding:true});
    fixtureModule('useAuthStore').useAuthStore.getState().setSession({userId:${JSON.stringify(buyerId)}});
    return fixtureModule('setAppLanguage').setAppLanguage('vi');
  })()`);
  await route('/categories');
  await waitFor(browser, `document.querySelector('[aria-label="Đóng ưu đãi chào mừng"]') === null`);
  await run(`fixtureModule('useCampaignStore').useCampaignStore.getState().resetDemo()`);
  await route('/home');
  await waitFor(browser, `document.querySelector('[data-testid="product-card-studio-headphones"]') !== null`);
  assert.equal(await run(`document.querySelector('[aria-label="Đóng chương trình khuyến mại"]') !== null`), false);
  assert.equal(await run(`document.querySelector('[aria-label="Đóng ưu đãi chào mừng"]') !== null`), false);
  await screenshot('home');
  await route('/product/thien-thao-chicken');
  await waitFor(browser, `location.pathname === '/product/thien-thao-chicken'`);
  assert.equal(await run(`fixtureModule('useCartStore').useCartStore.getState().appliedVouchers.product`), null);
  assert.equal(await run(`fixtureModule('useCartStore').useCartStore.getState().lines.length`), 0);
  await click('Voucher của shop · Xem điều kiện và nhận mã ›');
  await waitFor(browser, `location.pathname === '/campaign-voucher/chicken-35'`);
  await click('Nhận mã');
  await waitFor(browser, `fixtureModule('useVoucherStore').useVoucherStore.getState().collectedIds.includes('chicken-35')`);
  await screenshot('voucher-claimed');
  await route('/voucher-wallet');
  await waitFor(browser, `document.body.innerText.includes('THIENTHAO35') || document.body.innerText.includes('Thiên Thảo giảm 35%')`);
  assert.equal(await run(`(() => {
    const labels = ['Mã ưu đãi đã lưu','Sưu tầm và dùng cho đơn hàng tiếp theo.','Điều kiện ›'];
    return [...document.querySelectorAll('div,span')].some(node => !node.children.length
      && labels.includes(node.textContent.trim()) && node.textContent !== node.textContent.trim());
  })()`), false, 'Voucher text must not contain layout whitespace rendered as extra lines on Android');
  await screenshot('wallet');
  assert.deepEqual(await run(`fixtureModule('useVoucherStore').useVoucherStore.getState().usedIds`), []);
  console.log('PASS: product → voucher claim → existing wallet, without automatic cart changes');

  const christmasActive = await run(`fixtureModule('loadCampaigns').loadCampaigns().then(items=>items.some(item=>item.id==='christmas-voucher' && Date.now()>=item.startsAt && Date.now()<item.endsAt))`);
  if (christmasActive) {
    await route('/campaign/christmas-voucher');
    await waitFor(browser, `location.pathname === '/campaign/christmas-voucher' && document.body.innerText.includes('Sản phẩm tham gia')`);
    await screenshot('campaign');
    console.log('PASS: campaign navigation retains voucher and product cards');
  }

  await run(`(() => {
    const state = fixtureModule('useCartStore').useCartStore.getState(); state.reset();
    const catalog = fixtureModule('catalogProducts').catalogProducts;
    state.addProduct(catalog.find(item => item.id === 'thien-thao-chicken'),undefined,1);
    state.addProduct(catalog.find(item => item.id === 'kale'),undefined,2);
    state.setAllSelected(true);
    state.saveAddress({name:'Khách thử',phone:'912345678',address:'Địa chỉ thử'},true);
  })()`);
  await route('/cart');
  await click('Voucher shop thien-thao');
  await click('THIENTHAO35');
  await click('Đồng ý');
  await waitFor(browser, `fixtureModule('useCartStore').useCartStore.getState().appliedVouchers.shops?.['thien-thao'] === 'THIENTHAO35'`);
  await click('Voucher shop dalat');
  await click('Nhận mã DALAT10');
  await click('DALAT10');
  await click('Đồng ý');
  await waitFor(browser, `fixtureModule('useCartStore').useCartStore.getState().appliedVouchers.shops?.dalat === 'DALAT10'`);
  await screenshot('shop-vouchers');
  await click('Thanh Toán (2)');
  await waitFor(browser, `document.body.innerText.includes('Xem lại thanh toán')`);
  await click('Chọn voucher');
  await click('Nhận mã ORGANICVIET');
  await click('ORGANICVIET');
  await click('Nhận mã FREESHIP');
  await click('FREESHIP');
  await click('Đồng ý');
  await waitFor(browser, `fixtureModule('useCartStore').useCartStore.getState().appliedVouchers.shipping === 'FREESHIP'`);
  const expected = await run(`(() => {
    const state=fixtureModule('useCartStore').useCartStore.getState();
    return fixtureModule('getCartTotals').getCartTotals(state.lines,state.appliedVouchers,'delivery',fixtureModule('getVoucherBuyer').getVoucherBuyer());
  })()`);
  assert.deepEqual(expected.errors, []);
  assert.equal(expected.usedVoucherIds.length, 4);
  await run(`(() => {
    const node=[...document.querySelectorAll('[role="checkbox"]')].find(node=>/điều khoản/i.test(node.getAttribute('aria-label') || node.textContent));
    if(!node) throw Error('Missing terms'); node.scrollIntoView({block:'center'}); node.click();
  })()`);
  await screenshot('checkout');
  await click('Đặt đơn thử');
  await waitFor(browser, `location.pathname === '/orders' && fixtureModule('useDemoOrderStore').useDemoOrderStore.getState().orders.length === 2`);
  assert.equal(await run(`fixtureModule('useDemoOrderStore').useDemoOrderStore.getState().orders.reduce((sum,order)=>sum+order.total,0)`), expected.total);
  assert.equal(await run(`fixtureModule('useVoucherStore').useVoucherStore.getState().usedIds.length`), 4);
  await run(`fixtureModule('useAuthStore').useAuthStore.getState().setSession({userId:'another-campaign-browser-buyer'})`);
  await waitFor(browser, `fixtureModule('useVoucherStore').useVoucherStore.getState().buyerId === 'another-campaign-browser-buyer'`);
  assert.deepEqual(await run(`fixtureModule('useVoucherStore').useVoucherStore.getState().collectedIds`), []);
  await run(`fixtureModule('useAuthStore').useAuthStore.getState().setSession(null)`);
  assert.deepEqual(browser.errors, []);
  console.log('PASS: shop/platform/shipping selection, reconciled split orders, redemption and account isolation');
} catch (error) {
  console.error('URL:', await run('location.href').catch(() => 'unknown'));
  console.error('Body:', (await run('document.body.innerText').catch(() => '')).slice(0,3500));
  console.error('Runtime:', browser.errors.map(error => error.slice(0,500)));
  throw error;
} finally {
  await browser.send('Page.close').catch(() => {});
  browser.close();
}

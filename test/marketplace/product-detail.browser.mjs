import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { connectBrowser, waitFor } from './cdp.mjs';

const browser = await connectBrowser();
const run = expression => browser.evaluate(expression);
const output = 'dist/product-detail';
const base = process.env.MARKETPLACE_URL || 'http://localhost:8084';
const clickId = id => run(`detailNode('${id}').click()`);
const route = async id => {
  await run(`fixtureModule('router').router.push('/product/${id}')`);
  await waitFor(browser, `location.pathname === '/product/${id}' && document.getElementById('product-detail-${id}') !== null`, 20000);
  await run(`globalThis.detailProductId='${id}'`);
};
const clickText = async text => {
  const value = JSON.stringify(text);
  assert.equal(await run(`(() => {
    const node=[...document.querySelectorAll('[role="button"]')].find(node=>node.checkVisibility() && !node.closest('[aria-hidden="true"]')
      && (node.getAttribute('aria-label')===${value} || node.textContent.trim()===${value}));
    if(!node)return false;node.click();return true;
  })()`), true, `Find control: ${text}`);
};
const shot = async name => {
  await new Promise(resolve => setTimeout(resolve, 350));
  await browser.screenshot(`${output}/${name}.png`);
};
let initialized = false;
try {
  await mkdir(output, { recursive: true });
  await browser.send('Page.navigate', { url: `${base}/home` });
  await waitFor(browser, `typeof __r !== 'undefined' && document.querySelector('[role="tab"]') !== null`, 60000);
  await run(`(() => {
    globalThis.fixtureModule=name=>[...__r.getModules().values()].filter(m=>m.isInitialized).map(m=>m.publicModule?.exports).find(m=>m?.[name]);
    globalThis.detailNode=id=>document.getElementById('product-detail-'+detailProductId)?.querySelector('[data-testid="'+id+'"]');
    globalThis.detailOriginal={auth:fixtureModule('useAuthStore').useAuthStore.getState(),cart:fixtureModule('useCartStore').useCartStore.getState(),theme:fixtureModule('useAppStore').useAppStore.getState().themeMode};
    fixtureModule('useAuthStore').useAuthStore.setState({hasCompletedOnboarding:true});
    return fixtureModule('setAppLanguage').setAppLanguage('vi');
  })()`);
  initialized = true;
  await waitFor(browser, `document.querySelector('[data-testid="home-screen"]') !== null`, 15000);
  await run(`fixtureModule('useAppStore').useAppStore.getState().setThemeMode('light')`);
  await route('studio-headphones');
  await waitFor(browser, `detailNode('product-detail-gallery')?.querySelector('img')?.complete === true`, 15000);
  await shot('overview-light');
  assert.equal(await run(`detailNode('product-detail-price').textContent`), '449.000đ');
  assert.equal(await run(`detailNode('product-detail-compare-price').textContent`), '599.000đ');
  assert.equal(await run(`/thu hoạch|dinh dưỡng|canh tác/i.test(document.body.innerText)`), false);
  for (const id of ['seller', 'reviews', 'details', 'overview']) {
    await clickId(`product-detail-tab-${id}`);
    await new Promise(resolve => setTimeout(resolve, 900));
    const y = await run(`detailNode('product-detail-scroll').scrollTop`);
    assert.ok(id === 'overview' ? y <= 2 : y > 200, `${id} anchor changes scroll position`);
  }
  await clickId('product-detail-tab-reviews');
  await new Promise(resolve => setTimeout(resolve, 900));
  await clickText('Có hình ảnh');
  assert.equal(await run(`document.body.innerText.includes('hoang_nam') && !document.body.innerText.includes('thao_nguyen')`), true);
  await clickText('Tất cả');
  await clickText('Xem thêm đánh giá');
  assert.ok(await run(`document.body.innerText.includes('duc_minh')`));
  await clickText('Thu gọn');
  await shot('reviews-light');
  await clickId('product-detail-tab-overview');
  await new Promise(resolve => setTimeout(resolve, 900));
  await run(`fixtureModule('useAppStore').useAppStore.getState().setThemeMode('dark')`);
  await shot('overview-dark');
  await run(`fixtureModule('useAppStore').useAppStore.getState().setThemeMode('light')`);

  const layouts = [];
  for (const width of [320, 390, 430]) {
    await browser.send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: true });
    await shot(`overview-${width}`);
    const layout = await run(`(() => {
      const bar=detailNode('product-detail-purchase-bar');
      const add=detailNode('product-detail-add-to-cart');
      const buy=detailNode('product-detail-buy-now');
      return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,bar:bar.getBoundingClientRect().toJSON(),add:add.getBoundingClientRect().toJSON(),buy:buy.getBoundingClientRect().toJSON()};
    })()`);
    assert.equal(layout.overflow, false);
    assert.ok(layout.bar.height <= 72, 'Purchase controls stay in one row');
    assert.equal(layout.add.top, layout.buy.top);
    assert.ok(layout.buy.right <= width);
    layouts.push(layout);
  }
  await browser.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await route('daily-sneakers');
  await clickId('product-option-1');
  assert.equal(await run(`detailNode('product-detail-price').textContent`), '650.000đ');
  assert.equal(await run(`detailNode('product-detail-compare-price') !== null`), false);
  for (let index = 0; index < 4; index++) await clickText('Tăng số lượng');
  await clickId('product-option-0');
  await clickText('Tăng số lượng');
  await clickId('product-option-1');
  assert.ok(await run(`document.body.innerText.includes('Còn 5 sản phẩm')`));
  await run(`fixtureModule('useAuthStore').useAuthStore.getState().setSession({userId:'detail-preview',userData:{name:'Khách thử'}});fixtureModule('useCartStore').useCartStore.setState({lines:[]})`);
  await clickId('product-detail-add-to-cart');
  await waitFor(browser, `fixtureModule('useCartStore').useCartStore.getState().lines.length === 1`, 5000);
  assert.deepEqual(await run(`(()=>{const line=fixtureModule('useCartStore').useCartStore.getState().lines[0];return {sku:line.pack.id,quantity:line.quantity,price:line.pack.price};})()`),
    { sku: 'daily-sneakers-40', quantity: 5, price: 650000 });
  await clickId('product-detail-buy-now');
  await waitFor(browser, `document.body.innerText.includes('Đặt đơn thử')`, 15000);
  await shot('buy-now');
  assert.ok(await run(`document.body.innerText.includes('650.000') || document.body.innerText.includes('3.250.000')`));
  await clickText('Đóng');
  await waitFor(browser, `!document.body.innerText.includes('Đặt đơn thử')`, 5000);
  await route('everyday-bag');
  for (const id of ['product-detail-add-to-cart', 'product-detail-buy-now']) {
    assert.equal(await run(`detailNode('${id}').getAttribute('aria-disabled')`), 'true');
  }
  assert.equal(await run(`detailNode('product-detail-promotions') !== null`), false);
  await run(`fixtureModule('useAuthStore').useAuthStore.getState().setSession(null)`);
  await route('studio-headphones');
  await clickId('product-detail-buy-now');
  await waitFor(browser, `location.pathname === '/login'`, 10000);
  await run(`fixtureModule('clearPendingMemberAction').clearPendingMemberAction();fixtureModule('router').router.back()`);
  await waitFor(browser, `location.pathname === '/product/studio-headphones'`, 10000);
  await route('tomatoes');
  await shot('food-overview');
  assert.equal(await run(`detailNode('product-detail-price').textContent`), '45.000đ');
  await clickId('product-detail-tab-reviews');
  await new Promise(resolve => setTimeout(resolve, 900));
  await shot('food-reviews');
  await route('kale');
  await clickText('Xem ảnh 2');
  assert.ok(await run(`document.body.innerText.includes('2/3')`));
  await shot('gallery-selection');
  assert.deepEqual(browser.errors, []);
  await writeFile(`${output}/layout.json`, JSON.stringify(layouts, null, 2));
  console.log('PASS: detail sections, gallery, review filters, light/dark, 320/390/430px, SKU prices/stock, cart, checkout and sold-out state.');
} finally {
  if (initialized) await run(`fixtureModule('useCartStore').useCartStore.setState(detailOriginal.cart);fixtureModule('useAuthStore').useAuthStore.setState(detailOriginal.auth);fixtureModule('useAppStore').useAppStore.getState().setThemeMode(detailOriginal.theme)`).catch(() => {});
  await browser.send('Page.close').catch(() => {});
  browser.close();
}

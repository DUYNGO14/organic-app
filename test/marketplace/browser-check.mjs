import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { connectBrowser, waitFor } from './cdp.mjs';

const browser = await connectBrowser();
const base = process.env.MARKETPLACE_URL || 'http://localhost:8084';
await mkdir('dist/ui-restore-checks', { recursive: true });
const screenshot = async (name) => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  await browser.screenshot(`dist/ui-restore-checks/${name}.png`);
};
const click = async (label) => {
  const found = await browser.evaluate(`(() => {
    const nodes = [...document.querySelectorAll('[role="button"],button,[role="tab"]')];
    const target = nodes.find(node => node.checkVisibility() && !node.closest('[aria-hidden="true"]') && (node.getAttribute('aria-label') === ${JSON.stringify(label)} || node.textContent.trim() === ${JSON.stringify(label)}));
    if (!target) return false; target.click(); return true;
  })()`);
  assert.ok(found, `Missing control: ${label}`);
};
const route = async (path) => browser.evaluate(`fixtureModule('router').router.push(${JSON.stringify(path)})`);

try {
  void browser.send('Page.navigate', { url: `${base}/home` });
  await waitFor(browser, `document.querySelector('[role="tab"]') !== null`);
  await browser.evaluate(`(() => {
    globalThis.fixtureModule = name => [...__r.getModules().values()].filter(module => module.isInitialized).map(module => module.publicModule?.exports).find(module => module?.[name]);
    fixtureModule('useAuthStore').useAuthStore.setState({ hasCompletedOnboarding: true });
    return fixtureModule('setAppLanguage').setAppLanguage('vi');
  })()`);
  await new Promise(resolve => setTimeout(resolve, 300));
  await waitFor(browser, `document.querySelector('[data-testid="product-card-studio-headphones"]') !== null`);
  assert.equal(await browser.evaluate(`document.querySelector('[aria-label="Đóng ưu đãi chào mừng"]') !== null`), false);
  assert.equal(await browser.evaluate(`document.querySelector('[aria-label="Đóng chương trình khuyến mại"]') !== null`), false);
  console.log('PASS: minimal marketplace home has no automatic promotion popups');
  assert.equal(await browser.evaluate(`document.body.innerText.includes('ĐI CHỢ CÙNG ADIGO')`), false);
  await screenshot('home');
  await route('/product/kale');
  await waitFor(browser, `document.body.innerText.includes('Mua ngay') && document.body.innerText.includes('Nhà bán hàng')`);
  assert.ok(await browser.evaluate(`[...document.querySelectorAll('[role="button"]')].some(node => /ảnh|photo/i.test(node.getAttribute('aria-label') || ''))`), 'Original product gallery thumbnails must be present');
  await screenshot('product');
  console.log('PASS: original home and detail/gallery components restored');

  await browser.evaluate(`fixtureModule('router').router.replace('/search')`);
  await waitFor(browser, `location.pathname === '/search' && document.querySelector('input') !== null`);
  await browser.evaluate(`document.querySelector('input').focus()`);
  await browser.send('Input.insertText', { text: 'ga thien thao' });
  await waitFor(browser, `document.body.innerText.includes('Gà Thiên Thảo')`);
  await browser.evaluate(`document.querySelector('input').dispatchEvent(new KeyboardEvent('keydown', {key:'Enter',code:'Enter',bubbles:true}))`);
  await waitFor(browser, `location.pathname === '/search/results' && document.body.innerText.includes('Gà Thiên Thảo')`);
  await screenshot('search');
  await browser.evaluate(`document.querySelector('input').focus()`);
  await waitFor(browser, `location.pathname === '/search' && document.querySelector('input')?.value === 'ga thien thao'`);
  await click('Quay lại');
  await waitFor(browser, `location.pathname === '/search/results'`);
  console.log('PASS: original search field/cards, separate results and edit/cancel');

  await browser.evaluate(`(() => {
    fixtureModule('useAuthStore').useAuthStore.getState().setSession({userId:'restore-browser-fixture',userData:{name:'Khách thử'}});
    const cart = fixtureModule('useCartStore').useCartStore.getState(); cart.reset();
    const products = fixtureModule('catalogProducts').catalogProducts;
    const first = products.find(product => product.id === 'kale'), second = products.find(product => product.id === 'eggs');
    cart.addProduct(first); cart.addProduct(second); cart.setAllSelected(true);
    cart.saveAddress({name:'Khách thử',phone:'900000000',address:'Địa chỉ thử'},true);
  })()`);
  await route('/cart');
  await waitFor(browser, `document.body.innerText.includes('Thiên Thảo') && document.body.innerText.includes('Đà Lạt Xanh')`);
  await screenshot('cart');
  const checkoutLabel = await browser.evaluate(`[...document.querySelectorAll('[role="button"]')].find(node => /Thanh toán.*2/i.test(node.textContent) && node.checkVisibility())?.textContent.trim()`);
  assert.ok(checkoutLabel, 'Original checkout button is present');
  await click(checkoutLabel);
  await waitFor(browser, `document.body.innerText.includes('Đặt đơn thử')`);
  assert.equal(await browser.evaluate('location.pathname'), '/cart', 'Checkout must remain a bottom sheet');
  await screenshot('checkout-sheet');
  assert.ok(await browser.evaluate(`(() => {
    const notice = [...document.querySelectorAll('div')].find(node => node.textContent.startsWith('Đặt đơn thử ·') && !node.children.length);
    for (let node = notice; node; node = node.parentElement) {
      if (node.getBoundingClientRect().height < 1) return false;
    }
    return Boolean(notice);
  })()`), 'Checkout content must have a visible viewport');
  await browser.evaluate(`(() => {
    const boxes=[...document.querySelectorAll('[role="checkbox"]')].filter(node => node.checkVisibility() && !node.closest('[aria-hidden="true"]'));
    const terms=boxes.find(node=>/điều khoản/i.test(node.getAttribute('aria-label') || node.textContent));
    if(!terms) throw Error('Missing existing terms checkbox'); terms.click();
  })()`);
  await click('Đặt đơn thử');
  await waitFor(browser, `location.pathname === '/orders' && fixtureModule('useDemoOrderStore').useDemoOrderStore.getState().orders.length === 2`);
  assert.equal(await browser.evaluate(`fixtureModule('useCartStore').useCartStore.getState().lines.length`), 0);
  await screenshot('orders');
  console.log('PASS: original cart cards, checkout bottom sheet, demo orders in original order UI');
  await browser.evaluate(`fixtureModule('useAuthStore').useAuthStore.getState().setSession(null)`);
  await waitFor(browser, `fixtureModule('useDemoOrderStore').useDemoOrderStore.getState().orders.length === 0`);
  assert.deepEqual(browser.errors, [], 'No runtime errors in restored flow');
} catch (error) {
  console.error('URL:', await browser.evaluate('location.href').catch(() => 'unknown'));
  console.error('Body:', (await browser.evaluate('document.body.innerText').catch(() => '')).slice(0, 2200));
  console.error('Runtime:', browser.errors.map(message => message.slice(0, 300)));
  throw error;
} finally {
  await browser.send('Page.close').catch(() => {});
  browser.close();
}

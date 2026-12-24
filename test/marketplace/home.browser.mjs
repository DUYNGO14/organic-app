import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { connectBrowser, waitFor } from './cdp.mjs';

const browser = await connectBrowser();
const base = process.env.MARKETPLACE_URL || 'http://localhost:8084';
const output = 'dist/marketplace-home';
await mkdir(output, { recursive: true });
let originalTheme = 'light';
const run = expression => browser.evaluate(expression);
const route = path => run(`fixtureModule('router').router.push(${JSON.stringify(path)})`);
const click = async label => {
  const expression = `(() => {
    const node = [...document.querySelectorAll('[role="button"],[role="radio"],button')].find(node => node.checkVisibility()
      && !node.closest('[aria-hidden="true"]') && node.getAttribute('aria-disabled') !== 'true'
      && (node.getAttribute('aria-label') === ${JSON.stringify(label)} || node.textContent.trim() === ${JSON.stringify(label)}));
    if (!node) return false; node.scrollIntoView({block:'center'}); node.click(); return true;
  })()`;
  await waitFor(browser, expression, 15000);
};
const shot = async name => {
  await new Promise(resolve => setTimeout(resolve, 400));
  await browser.screenshot(`${output}/${name}.png`);
};

try {
  await browser.send('Page.navigate', { url: `${base}/home` });
  await waitFor(browser, `document.querySelector('[role="tab"]') !== null`);
  await run(`(() => {
    globalThis.fixtureModule = name => [...__r.getModules().values()].filter(module => module.isInitialized)
      .map(module => module.publicModule?.exports).find(module => module?.[name]);
    fixtureModule('useAuthStore').useAuthStore.setState({hasCompletedOnboarding:true});
    return fixtureModule('setAppLanguage').setAppLanguage('vi');
  })()`);
  await waitFor(browser, `document.querySelector('[data-testid="home-screen"] [data-testid="product-card-studio-headphones"]') !== null && document.querySelector('[data-testid="home-flash-card-studio-headphones"]') !== null`);
  originalTheme = await run(`fixtureModule('useAppStore').useAppStore.getState().themeMode`);
  await run(`fixtureModule('useAppStore').useAppStore.getState().setThemeMode('light')`);
  assert.equal(await run(`document.querySelectorAll('[aria-label="Tìm sản phẩm, thương hiệu, gian hàng"]').length`), 1);
  assert.equal(await run(`document.querySelector('[aria-label="Đóng ưu đãi chào mừng"]') !== null`), false);
  assert.equal(await run(`document.querySelector('[aria-label="Đóng chương trình khuyến mại"]') !== null`), false);
  await shot('home-light');
  assert.ok(await run(`document.body.innerText.includes('Gợi ý hôm nay')`));
  await click('Xem tất cả Flash Sale');
  await waitFor(browser, `location.pathname === '/products' && document.querySelector('[data-testid="product-card-studio-headphones"]') !== null`);
  assert.equal(await run(`document.querySelector('[data-testid="product-card-essential-tshirt"]') !== null`), false);
  assert.equal(await run(`document.querySelector('[data-testid="product-card-everyday-bag"]') !== null`), false);
  await route('/home');
  await waitFor(browser, `document.querySelector('[data-testid="home-screen"] [data-testid="product-card-studio-headphones"]') !== null`);
  await waitFor(browser, `(() => {
    const card=document.querySelector('[data-testid="home-screen"] [data-testid="product-card-studio-headphones"]');
    if (!card || !card.checkVisibility()) return false;
    const rect=card.getBoundingClientRect();
    return location.pathname === '/home' && rect.width > 150 && rect.height > 200 && rect.height <= 310;
  })()`, 15000);
  console.log('PASS: reference home header, compact flash section and active-sale collection link');

  await run(`document.querySelector('[data-testid="home-screen"] [data-testid="product-card-studio-headphones"]').scrollIntoView({block:'start'})`);
  await shot('cards-light');
  const cardLayout = await run(`(() => {
    const card=document.querySelector('[data-testid="home-screen"] [data-testid="product-card-studio-headphones"]');
    const find=text=>[...card.querySelectorAll('div')].find(node=>!node.children.length && node.textContent===text)?.getBoundingClientRect().toJSON();
    const rect=selector=>card.querySelector(selector)?.getBoundingClientRect().toJSON();
    const title=card.querySelector('[data-testid="product-card-title-studio-headphones"]');
    return {sale:find('Flash Sale'),discount:find('−25%'),card:card.getBoundingClientRect().toJSON(),
      image:rect('[data-testid="product-card-image-studio-headphones"]'),
      price:rect('[data-testid="product-card-price-studio-headphones"]'),titleFont:getComputedStyle(title).fontSize};
  })()`);
  assert.ok(cardLayout.sale && cardLayout.sale.top >= cardLayout.image.bottom, 'Sale pill sits below the image');
  assert.ok(cardLayout.discount && cardLayout.discount.top >= cardLayout.price.top, 'Discount sits beside the reference price');
  assert.ok(cardLayout.card.height <= 310, 'Two-column card must remain compact at a 390px viewport');
  assert.equal(cardLayout.titleFont, '12px');
  await writeFile(`${output}/card-layout.json`, JSON.stringify(cardLayout, null, 2));
  assert.equal(await run(`document.documentElement.scrollWidth <= innerWidth`), true);

  await run(`(() => {
    const client=fixtureModule('queryClient').queryClient, key=fixtureModule('homeKeys').homeKeys.feed();
    globalThis.savedHomeFeed=client.getQueryData(key);
    client.setQueryData(key, {...savedHomeFeed,pages:savedHomeFeed.pages.map((page,index)=>index ? page : {...page,
      items:page.items.map((item,position)=>position ? item : {...item,promotions:[{
        id:'boundary-test',type:'campaign',label:'Ưu đãi kiểm tra',conditional:false,endsAt:Date.now()+2200,
      }]})})});
  })()`);
  await waitFor(browser, `document.body.innerText.includes('Ưu đãi kiểm tra')`, 5000);
  await waitFor(browser, `!document.body.innerText.includes('Ưu đãi kiểm tra')`, 6000);
  await run(`fixtureModule('queryClient').queryClient.setQueryData(fixtureModule('homeKeys').homeKeys.feed(),savedHomeFeed)`);
  console.log('PASS: compact reference card, promotion strip, price discount and live expiry');

  await browser.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 844, deviceScaleFactor: 1, mobile: true });
  await shot('cards-small');
  assert.equal(await run(`document.documentElement.scrollWidth <= innerWidth`), true);
  assert.equal(await run(`(() => {
    const card = document.querySelector('[data-testid="home-screen"] [data-testid="product-card-studio-headphones"]');
    const price = card.querySelector('[data-testid="product-card-price-studio-headphones"]');
    const walker = document.createTreeWalker(price, NodeFilter.SHOW_TEXT);
    const tops = new Set();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const range = document.createRange(); range.selectNodeContents(node);
      for (const rect of range.getClientRects()) if (rect.width) tops.add(Math.round(rect.top));
    }
    return tops.size === 1;
  })()`), true, 'A regular VND price must not strand its currency symbol on another line at 320px');
  await browser.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await run(`fixtureModule('useAppStore').useAppStore.getState().setThemeMode('dark')`);
  await shot('cards-dark');
  await run(`fixtureModule('useAppStore').useAppStore.getState().setThemeMode('light')`);

  await click('Xem chi tiết Tai nghe không dây Studio Wireless');
  await waitFor(browser, `location.pathname === '/product/studio-headphones' && document.body.innerText.includes('Thông tin sản phẩm')`);
  assert.equal(await run(`/thu hoạch|dinh dưỡng|canh tác/i.test(document.body.innerText)`), false);
  await shot('general-product');

  await run(`(() => {
    fixtureModule('useAuthStore').useAuthStore.getState().setSession({userId:'modern-home-browser',userData:{name:'Khách thử'}});
    fixtureModule('useCartStore').useCartStore.getState().reset();
  })()`);
  await route('/home');
  await waitFor(browser, `document.querySelector('[data-testid="product-card-essential-tshirt"]') !== null`);
  await click('Thêm Áo thun cotton Essential dáng thoải mái vào giỏ hàng');
  await waitFor(browser, `location.pathname === '/product/essential-tshirt' && document.body.innerText.includes('Phân loại sản phẩm')`);
  assert.equal(await run(`fixtureModule('useCartStore').useCartStore.getState().lines.length`), 0);
  await click('Trắng · L159.000đ');
  await click('Thêm vào giỏ');
  await waitFor(browser, `fixtureModule('useCartStore').useCartStore.getState().lines.length === 1`);
  assert.equal(await run(`fixtureModule('useCartStore').useCartStore.getState().lines[0].pack.id`), 'essential-tshirt-l');
  await route('/home');
  await waitFor(browser, `document.querySelector('[data-testid="home-screen"] [data-testid="product-card-studio-headphones"]') !== null`);
  await click('Thêm Tai nghe không dây Studio Wireless vào giỏ hàng');
  await waitFor(browser, `fixtureModule('useCartStore').useCartStore.getState().lines.length === 2`);
  await click('Giỏ hàng, 2 sản phẩm');
  await waitFor(browser, `location.pathname === '/cart' && document.body.innerText.includes('Studio Tech') && document.body.innerText.includes('Everyday')`);
  await shot('multi-shop-cart');
  console.log('PASS: general product details, explicit SKU selection and correctly priced multi-shop cart');

  await route('/home');
  await waitFor(browser, `document.querySelector('[data-testid="product-card-everyday-bag"]') !== null`);
  const disabled = await run(`document.querySelector('[data-testid="product-card-everyday-bag"] [aria-label^="Thêm"]')?.getAttribute('aria-disabled')`);
  assert.equal(disabled, 'true');
  await click('Danh mục Điện tử');
  await waitFor(browser, `location.pathname === '/products' && document.body.innerText.includes('Studio Wireless')`);
  assert.equal(await run(`document.body.innerText.includes('Áo thun cotton Essential')`), false);
  await route('/home');
  await waitFor(browser, `document.querySelector('[aria-label="Tìm sản phẩm, thương hiệu, gian hàng"]') !== null`);
  await click('Tìm sản phẩm, thương hiệu, gian hàng');
  await waitFor(browser, `location.pathname === '/search' && document.querySelector('input') !== null`);
  console.log('PASS: sold-out state, category filtering and search entry');
  assert.deepEqual(browser.errors, [], 'No runtime errors in the redesigned buying flow');
} catch (error) {
  console.error('URL:', await run('location.href').catch(() => 'unknown'));
  console.error('Body:', (await run('document.body.innerText').catch(() => '')).slice(0, 2000));
  console.error('Runtime:', browser.errors);
  throw error;
} finally {
  await run(`fixtureModule('useAppStore').useAppStore.getState().setThemeMode(${JSON.stringify(originalTheme)})`).catch(() => {});
  await run(`fixtureModule('useAuthStore').useAuthStore.getState().setSession(null)`).catch(() => {});
  await browser.send('Page.close').catch(() => {});
  browser.close();
}

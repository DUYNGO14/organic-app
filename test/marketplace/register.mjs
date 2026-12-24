import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
// Native asset requires are numeric handles; domain tests do not render images.
globalThis.require = () => 1;
registerHooks({ resolve(specifier, context, next) {
  if (specifier === '@/features/products') return next(new URL('../../src/features/products/utils/purchasable-product.ts', import.meta.url).href, context);
  if (specifier === '@/features/vouchers') return next(new URL('../../src/features/vouchers/store/voucher.store.ts', import.meta.url).href, context);
  if (specifier === '@/constants/marketplace-shops') return next(new URL('../../src/constants/marketplace-shops.ts', import.meta.url).href, context);
  if (specifier === '@/features/cart') {
    return next(new URL('../../src/features/cart/store/cart.store.ts', import.meta.url).href, context);
  }
  if (specifier.startsWith('@/')) {
    const file = new URL(`../../src/${specifier.slice(2)}.ts`, import.meta.url);
    if (existsSync(file)) return next(file.href, context);
  }
  if (specifier.startsWith('.') && context.parentURL && !/\.(m?js|tsx?|json)$/i.test(specifier)) {
    const file = new URL(`${specifier}.ts`, context.parentURL);
    if (existsSync(file)) return next(file.href, context);
  }
  return next(specifier, context);
} });

# Buyer marketplace demo

Home and shared product cards now use a modern, minimal multi-category design.
The implementation and API mapping contract are documented in
`src/features/home/README.md`. This supersedes the earlier instruction to keep
the original Home and product-card layouts.

The shop storefront now follows the supplied banner/avatar, compact seller actions,
navigation tabs, voucher strip, best-seller preview and two-column product feed.
Its products reuse the compact search card and preserve shared catalog/SKU identity.
`/shop-reviews/[shopId]` shows shop-scoped review fixtures, derived scores/counts,
composable filters and text search, shop replies and full-screen review photos.
Follow state is persisted by buyer/shop; voucher claims use the existing wallet.
The shop directory provides combined accent-insensitive keyword/location filters,
working popularity/rating/product-count sorting, featured shops and product previews.
Counts and review summaries share the storefront source; absent seller verification,
distance and response-rate data are not fabricated.
Chat opens local contact/policy information until a messaging API is connected.
The shop profile hook is the boundary for future API data; photographs use HTTPS URLs.

Home uses the main-tabs header, explicit search field, manual campaign banners, category grid,
offers and a paginated discovery grid. Promotional popups do not mount on Home.
The remaining category mini placement, campaign pages and voucher wallet remain
available.

General demo products and the original food catalog share the same product
lookup. Every general product supplies explicit shop/SKU IDs, stock and prices.
The compatibility adapter still supports the original food fixtures. Native
asset handles and web asset objects are normalized for card display.

Product detail retains its established layout. It uses the real demo packages
for general products and omits food-only sections. Selecting quick add on a
multi-SKU card opens detail for variant selection. Existing seller behavior,
tab materials, cart groups and checkout bottom sheet are retained.

Checkout creates local demo orders only. It requires an address and retains the
current voucher behavior. No payment or legal-acceptance API request is made.
Prices, stock, shipping and discounts are sample data. Cart and demo orders are
cleared on logout/restart. Production buyer catalog/shop/checkout integration and
native-device testing remain separate work.

## Checks

```sh
npx tsc --noEmit
npm run lint
node --experimental-strip-types --import ./test/marketplace/register.mjs --test test/marketplace/*.test.mjs
node test/marketplace/home.browser.mjs
node test/marketplace/browser-check.mjs
node test/marketplace/campaign-browser-check.mjs
```

Browser checks use Chrome remote debugging on port 9223 against a local Expo
web preview (MARKETPLACE_URL, default http://localhost:8084). A synthetic session
is injected only into that browser; no login or server order request is made.
Home review artifacts are stored in `dist/marketplace-home`; compatibility
checks retain their existing output folders.

The home browser check covers a single header, disabled Home popups, separated
promotion tags, automatic expiry, 320px layout, dark/light themes, general product
detail, explicit SKU selection, multi-shop quick add, sold-out items, category
links and search entry. Domain tests additionally verify same-SKU price
comparisons, discount rounding, malformed data and stable promotion priority.

# Marketplace home and product cards

The buyer home is a minimal, multi-category marketplace. MainTabsShell owns its
safe area and shared `components/layout/AppHeader`: logo, search with an embedded
QR scanner action, notification/cart icons and a separate delivery-address row. Counts
come from the current session's notification and cart stores. Home does not add
another header or mount promotional popups on `/home`.

The feed is the main virtualized scroll container. Photographic green banners,
an eight-shortcut panel and compact Flash Sale cards form its header. Banners
swipe manually with an overlaid pager. The first shortcut row opens Flash Sale,
vouchers, shipping-voucher conditions and shops; the second links four real
marketplace categories. Flash cards use smaller 3:2 photos and genuine sold counts.
The two-column “Gợi ý hôm nay” grid uses the shared product card and paginates
through TanStack Query. Bottom-tab files and materials are unchanged.

## Data boundary

`api/home.api.ts` currently supplies local demo data. `getHomeContent()` returns
categories, banners (optional image and CTA label), offers and an optional fixed
flash-sale window. Home banners and general marketplace product photographs use
HTTPS image URLs directly in these loaders/fixtures. The
`/products?collection=flash-sale` entry filters by availability and currently
active flash promotions; the filter updates when a promotion expires.
`getHomeFeed(page, limit)` returns `{ items, page, nextPage, total }`.
Both responses are parsed by `schemas/home.schema.ts`.

Every item uses `ProductCardModel` from `src/schemas/product-card.schema.ts`.
`src/utils/product-card-model.ts` adapts existing product fixtures to that model.
Images accept native asset handles or URLs; web asset objects are normalized
to their URI. Missing or failed images show a neutral image placeholder.

To connect an API, replace the home loaders with calls through the existing
HTTP layer and map responses to these schemas. Replace the demo lookup in
`hooks/use-home-actions.ts` with the real product/SKU resolver as well. Unknown
products currently open detail rather than adding a fabricated SKU to the cart.
Prices and stock displayed here are not server reservations or checkout quotes.

## Card and promotion contract

- Required: `id`, `name`, `image` (nullable), `price`, `priceFrom`, `available`,
  and `promotions` (may be empty).
- Optional: `compareAtPrice`, `shopName`, `shippingFrom`, `rating`, `reviewCount`,
  `soldCount` and verified `certification`.
- Promotions contain `id`, `type`, `label`, optional millisecond `startsAt` /
  `endsAt`, `conditional`, and an optional typed destination action.
- Types: `discount`, `flash_sale`, `voucher`, `shipping`, `campaign`, `new`.
- Card presentation follows the user-supplied reference: a full-bleed 4:3 image,
  a thin sale strip beneath it, one shop/rating/sales line, a two-line 12px title,
  and price/cart controls at the bottom. New/sold-out status remains on the image.
  A percentage derived from comparable prices, rounded down, sits by the old price.
- Promotion selection retains one voucher and one shipping offer. The compact
  card displays the first as one small icon ticket, preferring the voucher.
  Labels saying “đến” communicate a maximum; other conditional labels explicitly
  append “Có điều kiện”. Displaying a voucher does not claim or apply it.
- Cards use the original Organic Việt Nam green palette: primary prices,
  sprout-green cart actions, leaf-tint voucher/discount labels and a primary-to-
  secondary campaign gradient. Countdown capsules use on-primary text for contrast.
  The 32px visible square
  cart icon has a separate 48px touch target. Horizontal offer height is measured
  per visible product and can shrink; it no longer reserves a 382px minimum.
- Below 156px card width, sold counts remain in the accessibility label while
  the visible header prioritizes shop and rating. The cart target uses the card's
  outer gutter so ordinary VND prices retain their currency symbol on the same
  line. No amount is hidden with an ellipsis to achieve the smaller layout.
- No percentage or crossed-out price appears for a price range. The adapter
  selects the lowest in-stock SKU, or the lowest SKU if all are out of stock.
- Promotions start inclusively and end exclusively. One shared foreground clock
  updates visible tags. The flash-sale window uses the existing persisted demo
  epoch and does not renew on navigation or app restart.
- Explicit timed `discount` offers gate both the percentage and comparison price;
  expiry never invents a new selling price. When several offers share a type,
  source order is retained so the API can select its preferred offer first.
- Sold-out cards replace campaign tags with “Hết hàng”, hide promotional benefits
  and disable quick add. Ratings, sales and verification are never fabricated.

The same card is used by home, catalog, search, shops and campaign listings.
Clicking its content opens detail; quick add is a separate target. Multiple-SKU
products open detail for explicit selection. The existing checkout remains a demo.

## Demo fixtures and images

General products live in `features/products/api/fixtures/marketplace-products.data.ts`
and are included in the same catalog as the original food products. Their detail
adapter preserves actual demo SKU IDs, prices and stock and omits farming content.
The Mẹ & bé category intentionally exercises the empty-catalog state.

Marketplace photographs are referenced directly by HTTPS URLs in the product
fixtures and Home loader; there are no bundled copies in an image folder.
The Unsplash image endpoints are:
headphones `photo-1505740420928-5e560c06d30e`, T-shirt
`photo-1521572163474-6864f9cf17ab`, sneakers `photo-1542291026-7eec264c27ff`,
stool `photo-1503602642458-232111445657`, skincare
`photo-1608248543803-ba4f8c70ae0b`, books `photo-1544947950-fa07a98d237f`,
watch `photo-1523275335684-37898b6baf30`, bag `photo-1548036328-c9fa89d128fa`.
The home grocery illustration uses the user-supplied Unsplash source
`photo-1542838132-92c53300491e` through its direct image URL.
Source form: `https://images.unsplash.com/<photo-id>?auto=format&fit=crop&w=640&q=80`.

## Verification

```sh
npx tsc --noEmit
npm run lint
node --experimental-strip-types --import ./test/marketplace/register.mjs --test test/marketplace/*.test.mjs
node test/marketplace/home.browser.mjs
```

Browser verification uses a local Expo web preview and Chrome debugging port 9223.
Screenshots go to `dist/marketplace-home`. It uses a synthetic local session and
does not log in, submit payments or create server orders. Native-device validation
is separate from browser checks and bundle export.

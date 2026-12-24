# Buyer promotion demo

This implements local buyer promotion flows, not a commerce backend or an exact
copy of either marketplace's private popup algorithm. Campaign listings now use
the shared minimal marketplace product card. Home does not mount promotional
popups; voucher wallet, checkout bottom sheet and category mini placements remain.

## Data and entry points

- `api/fixtures/campaigns.data.ts`: campaign content, schedule, priority, artwork
  and typed actions. `services/campaigns.service.ts` is the async data adapter;
  TanStack Query owns fetched campaign data.
- `src/constants/buyer-vouchers.ts`: numeric eligibility and pricing rules.
  `src/features/vouchers/api/fixtures/campaign-vouchers.data.ts` supplies the
  corresponding display copy. THIENTHAO35 applies only to the chicken product
  in the Thiên Thảo shop; DALAT10 requires 50,000đ of Đà Lạt goods.
- Demo dates share `adigo.promotion-demo.epoch.v1`, saved once in MMKV. They do
  not renew on every app restart. Christmas runs in December of the seeded
  year; Tết is upcoming, and ended/member-only examples are provided.
- `/campaign/[campaignId]` reuses existing product/voucher cards.
  `/campaign-voucher/[voucherId]` exposes existing voucher terms and claim/use
  actions. Product detail links to its shop's voucher without changing layout.

## Popup delivery

The existing coordinator selects by availability, priority, audience and destination.
Home does not mount the coordinator, so neither large nor mini popups appear there.
The retained large-popup module has no active Home placement in the current shell.
Mini popups run on categories for 12 seconds after image load, with a
90-second cooldown and three impressions per campaign/day. Days use UTC+7.
These limits are ADIGO defaults, not asserted Shopee or TikTok Shop settings.

Click/dismiss suppresses that campaign for the session, across tabs and account
changes. A mini never overlaps a large popup. Keyboard, AppState and shared
AppSheet visibility block delivery. Hidden/expired slots are removed; late
images time out after 15 seconds and do not count an impression. The old
welcome-popup seen marker is migrated into the current day's modal cap.

## Claim and checkout

Promotional navigation never changes the cart or applies a voucher. Claiming
requires sign-in and rechecks eligibility; using a collected voucher opens
its eligible product/shop/catalog. Claiming is distinct from redemption.

Wallets, used IDs and purchase history are stored separately per buyer. The
existing legacy guest wallet is retained under `guest`, not assigned to an
arbitrary account. Demo profile IDs `demo-new-buyer` and `demo-repeat-buyer`
represent no prior purchases and a previous Thiên Thảo purchase respectively.
These are test fixtures, not extra customer-facing account controls.

Checkout supports one voucher per shop, one platform voucher and one shipping
voucher. Discounts apply shop → platform on remaining merchandise → shipping;
integer allocations retain every đồng and never exceed each group's balance.
Selection errors appear in the original summary and block submission. Only
successful order creation redeems vouchers and updates shop purchase history;
repeated submission of the same checkout is idempotent. Already-claimed
new-shop vouchers remain usable after a later purchase, until their expiry.

Local events (impression, click, dismiss, claim, redeem) are bounded to 200
records in `adigo.promotion-demo.events.v1`; no analytics or order API is sent.
`useCampaignStore.getState().resetDemo()` resets campaign exposure for tests.
No customer UI reset button is added.

## Validation and limits

Run TypeScript, Expo lint and the existing marketplace test command. Browser
checks use `test/marketplace/campaign-browser-check.mjs`, Chrome debugging port
9223, and MARKETPLACE_URL (default port 8084). Screenshots go to
`dist/campaign-checks`. The test injects only a local synthetic session.

Rules, stock, quotas and buyer history are device-local sample data. Production
must validate claims, cross-device caps, pricing and redemption on the server.
Admin tooling, real payment, cancellation/refund voucher restoration, and
cross-device synchronization are outside this demo. Native device validation
is separate from browser checks.

## Verification (2026-12-23)

TypeScript and Expo lint passed (seven pre-existing unused-symbol warnings in
profile files). All 17 buyer/domain tests and 203 seller tests passed. The
browser flow verified popup/product/claim/wallet, mini/campaign, four-voucher
checkout, split totals, redemption and account isolation with no runtime errors.
Web export and the Android Hermes bundle both exported successfully. No native
device execution or real commerce request was performed.

## References used for flow design

- Shopee collection locations: https://help.shopee.vn/portal/4/article/79336
- Shopee shop/platform/shipping scopes: https://help.shopee.vn/portal/4/article/79089
- TikTok Shop new-shop customer vouchers:
  https://seller-vn.tiktok.com/university/essay?knowledge_id=3409246692263682

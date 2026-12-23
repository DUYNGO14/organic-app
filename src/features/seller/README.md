# Seller feature

`src/features/seller/index.ts` is the public boundary for routes and other features. `account` owns the Profile screen; it imports Seller status and presentation through this boundary. Seller code does not belong under `account`.

## Current modules

| Directory | Responsibility |
| --- | --- |
| `contracts/` | DTO and validation shared by Seller modules |
| `application/` | Onboarding status, application API, validation, history, submit, reopen and cancel |
| `registration/` | Registration form, contact verification, document upload and draft saving |
| `shop/` | Seller overview, shop information screen, `/seller/me` API and shop media/update hooks |
| `products/` | Seller product API, category selection, product editor, review status and inventory controls |
| `logistics/` | Seller warehouses, Adigo address catalog, working hours, shipping choices and fee estimates |
| `orders/` | Seller order UI, fictional fixtures and in-memory workflow simulation |
| `analytics/` | Gifted Charts overview/reports with demo revenue derived from the shared order source |
| `deferred/` | Retained unused OTP, media hook and old review components; do not import into active flows |

The Profile entry routes existing sellers to `/seller-center`. ACTIVE sellers see the Seller overview; SUSPENDED or CLOSED sellers see status with management actions locked. Accounts without a seller application continue through the existing registration and review screens.

## Management UI scope

The MVP includes shop profile editing and product drafts, category-driven product details, SKU/inventory, product review states and shop/legal information entry points. Seller actions remain guarded by server status and API permissions; product management stays separate from buyer catalog code.

Seller logistics uses the GD4 Seller endpoints. Seller order and revenue screens currently show explicitly labeled demo data; live orders, carrier fulfillment, seller finance and server-side revenue aggregation still require backend contracts.

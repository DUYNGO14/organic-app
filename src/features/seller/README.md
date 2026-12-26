# Seller feature

`src/features/seller/index.ts` exposes screens and UI to routes and other features. `src/features/seller/public.ts` exposes status hooks, types and presentation helpers without loading Seller screens. `account` owns the Profile screen and imports Seller status through `@/features/seller/public`. Seller code does not belong under `account`. See [module boundaries](../../../docs/architecture.md).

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
| `shared/` | Cross-module UI, Seller status/config/media access, query keys, demo order store and pure helpers |
| `deferred/` | Retained unused OTP, media hook and old review components; do not import into active flows |

The Profile entry routes existing sellers to `/seller-center`. ACTIVE sellers see the Seller overview; SUSPENDED or CLOSED sellers see status with management actions locked. Accounts without a seller application continue through the existing registration and review screens.

## Management UI scope

The MVP includes shop profile editing and product drafts, category-driven product details, SKU/inventory, product review states and shop/legal information entry points. Seller actions remain guarded by server status and API permissions; product management stays separate from buyer catalog code.

Seller logistics uses the GD4 Seller endpoints. Seller order and revenue screens currently show explicitly labeled demo data; live orders, carrier fulfillment, seller finance and server-side revenue aggregation still require backend contracts.

## Module boundaries after phase 5

- `index.ts` is the UI boundary: routes and external features use its named screen/component exports.
- `public.ts` is the domain boundary: status hook, status type/guard, history eligibility and error presentation. It does not load screens.
- `contracts/` owns cross-module onboarding, application request/result/status and media DTOs/validation. It does not import implementation modules or UI.
- `shared/` owns code reused across Seller modules. It may depend on contracts and application-wide features/utilities, but does not import back into Seller implementation modules.
- Application-specific API/query/mutation use cases stay in `application`. Registration may call these use cases for creating, loading and saving an application; sharing a caller does not change the domain that owns the operation.
- Product-only controls, upload contexts and form utilities remain under `products`, including `products/components/shared`. Upload types are in `products/types`; list options are in `products/constants`.
- Mock/seed data stays centralized at `src/fixtures`, including `src/fixtures/seller/seller-demo-orders.ts`. The shared demo store holds state and consumes that seed.
- Do not add child-module barrels. Internal imports point directly to implementations with `@/`; external imports use the Seller boundaries above.

See [phase 5 review](../../../docs/refactoring-phase-5.md) and [deferred isolation](deferred/README.md).

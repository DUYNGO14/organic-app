# Seller feature

`src/features/seller/index.ts` is the public boundary for routes and other features. `account` owns the Profile screen; it imports Seller status and presentation through this boundary. Seller code does not belong under `account`.

## Current modules

| Directory | Responsibility |
| --- | --- |
| `contracts/` | DTO and validation shared by Seller modules |
| `application/` | Onboarding status, application API, validation, history, submit, reopen and cancel |
| `registration/` | Registration form, contact verification, document upload and draft saving |
| `shop/` | Existing `/seller/me` API, shop media and shop update hooks; no management UI yet |
| `deferred/` | Retained unused OTP, media hook and old review components; do not import into active flows |

The current Profile entry and `/seller-center` continue to use onboarding status. The existing routes keep their names and request payloads. Moving code does not change backend behavior.

## When management UI is built

1. Route an `ACTIVE` Seller from Profile to a Seller overview. The overview links to Shop information, Products and Legal profile. For `SUSPENDED` or `CLOSED`, show status and available read-only information according to backend permissions.
2. Put overview and shop information screens under `shop/`. Reuse the existing `/seller/me` API and hooks there. Keep the application screens under `application/` for legal history and profile update drafts.
3. Add `products/` inside this Seller feature for Seller product CRUD and its own query keys, schemas and screens. The existing top-level `features/products` is the buyer catalog and must not become the Seller management module.
4. Guard actions with server status and permissions. Do not construct a Seller ID from navigation parameters for APIs that resolve it from the authenticated session.
5. Export only screens and the small set of status types/helpers needed outside Seller from `index.ts`. Keep API, schemas and internal hooks private to their module until another feature genuinely needs them.

The management overview and product screens are planned extensions. They are not implemented by this folder move.

# Seller logistics

Entry: `/seller-warehouse`. Screens cover the warehouse list, detail, editor,
weekly schedule, shipping choices and internal shipping estimates.

## Ownership

- `schemas/`: response and form schemas, inferred types.
- `api/`: authenticated Nest Seller endpoints and response parsing.
- `hooks/`: account-scoped React Query keys, mutations, access and unsaved exit.
- `components/`: warehouse forms/cards, schedule days, shipping and estimate UI.
- `utils/`: address/payload validation, display and error mapping.
- `screens/`: route orchestration. Routes export through `features/seller` only.

Do not import product form components into this module. Warehouse addresses and
product origin are different catalogs. SKU inventory remains under products.

## API contract

Read `adigo-doc/api/logistics-api-reference.md` and
`adigo-doc/api/seller-logistics-frontend-integration.md` before changing payloads.
GET `/seller/logistics/addresses` has no query. Cache the full catalog with its
source version; filter PROVINCE then WARD locally using string codes/parentCode.
No district, external address provider or Google Maps integration is used.
Address search only reuses the current Seller's addresses; no Google fallback.
Changing an existing address clears its location. An unchanged address does not
write location metadata. A server pin requirement blocks saving with a clear error.

Warehouse DELETE stops a warehouse; it does not delete it permanently. Seller
and Admin statuses are independent. Default selection is per DISPATCH/RETURN.
Working hours retain all intervals, including multiple intervals per day.
No holidays/timezone are sent; preparation time is 0–10080 minutes.

## Mobile editing

Weekly schedule starts with quick presets (Mon–Sat, Mon–Fri, daily, and office
hours with a lunch break). Presets replace the week; custom bulk edits replace
only selected days. Replacing existing hours requires confirmation and remains
local until Save. Individual days are collapsed by default; open one to edit
split shifts, close the day, or copy its full schedule to other days.
Detail groups consecutive days with identical hours without changing saved data.

Province changes clear the dependent ward without validating its temporarily
empty value. Ward selection explicitly triggers ward validation, including
before the form is first submitted. Reusing an address validates all three
address fields together. Keep these transitions in `warehouse-address-form.ts`
so required errors cannot remain after selecting a valid ward.

Shipping writes contain one `change` only, never a snapshot or Admin policy.
On a template conflict, refresh config/templates and replay that exact intent
once. Success replaces the cached template; product caches are invalidated.
Warehouse mutations invalidate affected warehouse/template/search and product
caches, retaining the address catalog unless the server rejects its codes. Re-enabling a
warehouse/service does not resume products automatically.

Estimates are preview-only and use warehouse/package information without a
buyer address. Changes to form values clear the previous result.

## Verification

Run TypeScript, ESLint on this module, and seller product/logistics tests.

```powershell
.\node_modules\.bin\tsc.cmd --noEmit
.\node_modules\.bin\eslint.cmd src/features/seller/logistics test/seller-logistics --no-cache
$tests = @(rg --files test/seller-products test/seller-logistics -g '*.test.mjs')
node --import ./test/seller-products/register.mjs --test @tests
```

Manually verify Android/iOS keyboard avoidance, searchable selects, local time
pickers, dirty-form back gestures, light/dark themes, server errors and refresh.
Live API verification requires an ACTIVE Seller and a seeded address catalog.

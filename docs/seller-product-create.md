# Seller product creation

Implemented against `adigo-doc/api/seller-product-form-integration.md` and `product-management-api-reference.md`, with the agreed mobile upload flow from seller shop media.

## Behavior

- Drafts may omit required values; entered values are validated. Submission validates required category fields, gallery, SKU prices/initial stock and package data.
- Category fields support the documented types, schema choices/defaultValue choices, custom choices, false booleans and measured values. Category changes remap compatible values.
- Variant axes/options/SKUs have stable local IDs. Reordering preserves SKU input. Inventory already created is not overwritten through initialStock.
- Upload checks seller media access, uses the shared media transport with seller owner context and product/public or document/private as applicable. Product media is attached in product payloads; shop logo/cover link endpoints are not used.
- Save and submit are separate operations. The editor retains saved IDs/versions after partial success; uncertain create retries replay the original key/payload before applying subsequent edits.
- Description editing uses native rich text when registered, with text fallback for older development builds. Untouched HTML is preserved; text edits escape HTML and retain spaces/newlines.
- Logistics reads config, warehouse and templates. Package/service/COD validity is checked on submission, with the server remaining authoritative for warehouse schedules and policy limits.

## Verification

The editor presents five steps (basic, attributes, sales, compliance, shipping). Step changes retain the same form and never persist automatically. Save draft stays in the current step; submit is offered only at the last step. Back gestures at steps 2–5 return to the previous step. Upload/save blocks step changes.

DATE uses the profile's shared DateTimeInput without birth-date age limits. Selects support searchable single/multiple options and schema-permitted custom values; multi-select cancels without committing staged selections. SKU cards are collapsed and edited individually.

The five-step UI follows the supplied mobile references: compact progress, gallery first, name/description counters, required attributes before a collapsible two-column optional grid, paired stock/discount inputs, currency/unit suffixes and a grouped shipping layout. Layouts fall back to one column for narrow screens or large fonts.

Variant editing is staged in a bottom sheet. Group suggestions and option chips only change local sheet state; Cancel discards them, Confirm validates names, option uniqueness and backend axis/SKU limits before updating the form. Existing SKU combinations retain their IDs and input. Removing populated combinations still requires confirmation.

From `adigo-app`:

```powershell
node --import ./test/seller-products/register.mjs --test test/seller-products/product-form.test.mjs test/seller-products/product-save.test.mjs test/seller-products/product-categories.test.mjs test/seller-products/product-wizard.test.mjs
.\node_modules\.bin\tsc.cmd --noEmit
.\node_modules\.bin\eslint.cmd src/features/seller/products --no-cache
```

28 logic tests pass, including staged variant edits, axis/SKU limits, description length, step mapping and local calendar parsing; TypeScript and seller-products lint pass. Full-app lint currently fails on the existing `scripts/audit-i18n.cjs` no-undef error for `__dirname`, with additional warnings in HomeScreen and SellerWorkspaceHome.

Device/API smoke testing has not been performed. Before release, exercise Android and iOS with category Gà, permission denial, upload retry/private files, draft reopening, concurrent edits, schema changes and actual submission. Native rich text requires a development binary rebuilt with react-native-enriched-html; JavaScript reload alone cannot add its view managers.

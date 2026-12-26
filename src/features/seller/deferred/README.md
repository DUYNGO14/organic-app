# Deferred Seller code

Retained inactive code: the old application OTP API/schema/hook, application
history hook, registration media hook/key factory, registration review/success
components and the empty upload debug module.

These files are kept for reference. No active source may import or re-export
them, including via a barrel or dynamic import. They must not appear in Seller
index.ts/public.ts or route entries. Type-only imports from active code are
also disallowed so the boundary remains clear.

Deferred code may reference active contracts/APIs so TypeScript can still
check it. Such outgoing imports do not authorize activation. Integrating any
of this code into a live flow requires a separate explicit task and review.

Phase 5 checked all source imports/re-exports/dynamic string imports and found
no incoming dependency from active code to this directory.

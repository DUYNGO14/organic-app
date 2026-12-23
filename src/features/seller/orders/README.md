# Seller orders — UI demo

The seller center, order screens and revenue analytics share the in-memory
`useSellerDemoOrders` store. All records are fictional and labeled in the UI.
The source resets on logout, user changes and app restart; token refresh for the
same user retains the current demo session.

Order screens never call an order/payment/shipping/inventory mutation API.
Only pending → preparing → ready transitions and cancellation before ready are
simulated. Cancellation requires a reason. Repeated actions are idempotent.
The existing Seller status query controls access; only ACTIVE sellers use these
screens. Buyer orders remain a separate feature.

Future integration should replace the source through the data hook, normalize
backend statuses/actions there, and preserve the presentation model. These demo
types are not a promised backend wire contract.

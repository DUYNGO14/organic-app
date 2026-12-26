# Seller shared

Code reused by multiple Seller modules:

| Directory | Responsibility |
| --- | --- |
| `api` | Authenticated Seller status, onboarding configuration and registration media access |
| `hooks` | Shared status/config queries and the demo analytics clock |
| `query-keys` | Status, configuration, application and product cache key factories |
| `components` | Query/status/navigation UI and the demo page/notice |
| `components/orders` | Order card, items and status reused by Orders and Analytics |
| `components/analytics` | Overview displayed in the workspace and analytics screen |
| `store` | Session-scoped demo order source |
| `utils` | Error/presentation/order helpers |
| `utils/analytics` | Pure revenue aggregation and period calculations |

Import directly from the owning file; do not create a shared barrel. This layer
can use Seller contracts, global types/utilities/components and other features'
public APIs. It must not import from Seller application, registration, shop,
products, orders, logistics, analytics or deferred implementation directories.

Query key contents, storage keys, endpoint paths and behavior are unchanged by
the phase 5 moves. Never use a new key only because the key factory moved.

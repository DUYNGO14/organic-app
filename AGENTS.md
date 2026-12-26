# AGENTS.md

This is an Expo / React Native mobile app ("ADIGO", an organic produce commerce app). Prioritize mobile-first patterns, performance, and cross-platform (iOS + Android) compatibility.

## Stack (from package.json — do not assume anything else)

- Expo SDK **58** (`expo ~58`), React Native **0.88**, React **19**, TypeScript **6**
- Routing: `expo-router`
- Styling: **NativeWind 4.2.7 + Tailwind CSS 3.4.17** (Tailwind v3, NOT v4). `darkMode: "class"`
- Lists: `@shopify/flash-list` · Images: `expo-image` · Icons: `lucide-react-native`
- Server state: `@tanstack/react-query` · HTTP: `axios` · Client state: `zustand`
- Forms: `react-hook-form` + `zod` (+ @hookform/resolvers for zodResolver; confirm it is installed, add with npx expo install if not)
- Storage: `react-native-mmkv` (non-sensitive), `expo-secure-store` (tokens, secrets)
- Animation: `react-native-reanimated` 4 + `react-native-worklets`, `react-native-gesture-handler`
- Class helpers: `clsx` + `tailwind-merge`
- Also installed: `expo-linear-gradient`, `expo-blur`, `react-native-safe-area-context`, `react-native-keyboard-controller`, `expo-camera`, `expo-location`, `expo-notifications`, `expo-calendar`
- Installed but **do not use** for custom glass or tab-bar effects: `expo-glass-effect`, `expo-symbols`, `@expo/ui`. On iOS 26+, the tab bar uses system Liquid Glass provided by Expo Router Native Tabs. Earlier iOS versions use `IosGlassTabBar` with `expo-blur`. The custom Android tab bar uses `expo-blur` with a screen blur target.

Use what is already installed. Do not add a second library for something already covered (for example another state manager, form library, icon set, or storage). Before adding any new dependency, check the Expo-recommended modules and ask if unsure.

## Read order

1. This file: how to work in the repo (commands, structure, data layer, rules).
2. `DESIGN.md`: the visual design system (brand, typography, spacing, shapes, components).
3. `global.css` and `tailwind.config.js`: the actual implemented color tokens and type scale.

Read `DESIGN.md` before creating or changing ANY UI: screens, components, styles, theme, or tailwind/NativeWind config. Do not write UI from memory or from generic defaults.

If this file and `DESIGN.md` seem to conflict, follow the "Design system rules" section below. If still unclear, ask instead of guessing.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json` (currently 58).
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

The same applies to NativeWind, Reanimated, FlashList, react-native-mmkv, zod, and `@tanstack/react-query`: check their current docs for the installed major version (APIs differ between majors, for example MMKV and zod).

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint (also available as the `lint` script)
npx tsc --noEmit            # typecheck (there is no `typecheck` script)
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Project structure

```
src/
  app/                      # expo-router routes ONLY. Thin: render screens from features
  config/
    env.ts                  # validated environment variables
  lib/
    axios.ts                # CENTRAL API LAYER (axios + interceptors). Do not edit unless asked
    query-client.ts         # shared QueryClient
    api-error.ts            # getErrorMessage and error normalization
    cn.ts                   # clsx + tailwind-merge helper (reuse if it already exists)
  utils/
    secure-store.ts         # expo-secure-store wrapper (async): secureStorage, secureStore helpers
    mmkv.ts                 # react-native-mmkv instance + zustand storage adapter (sync)
    token.ts                # get/save/clear access + refresh token (SecureStore + memory cache)
  hooks/                    # generic hooks used by 2+ features (use-debounce.ts, use-app-colors.ts)
  components/               # shared UI (Button, Badge, Input, BottomBar...). No API knowledge
  features/
    <feature>/              # for example: auth, products, cart, orders, account
      api/<name>.api.ts     # functions that call the backend (axios + zod parse only)
      schemas/<name>.schema.ts   # zod schemas and inferred types
      hooks/                # react-query hooks
        use-<name>.ts       # exports useXxx
        <name>.keys.ts      # query key factory
      store/<name>.store.ts # zustand store (only if there is client state)
      components/           # components used only by this feature
      screens/              # screens rendered by routes in src/app
      index.ts              # public UI/screens/providers (and session lifecycle hooks)
      public.ts             # optional domain/store/type API, isolated from UI
```

Placement rules:

- Code belongs to a feature by default. Move to `lib/`, `utils/`, `hooks/`, or `components/` only when **two or more features** use it.
- A feature never imports deep files of another feature (`features/a/hooks/use-x`). Import UI from `@/features/a` and domain functions, stores, selectors or types from `@/features/a/public` when present. Domain-only features such as Media may use `index.ts` alone.
- Keep `public.ts` independent of screens, UI barrels and session lifecycle orchestration. Auth session lifecycle hooks stay in `auth/index.ts`; session state and pending member actions are in `auth/public.ts`. Do not re-export `public.ts` from the UI barrel.
- Within a feature, import the implementation directly using `@/`, never its own public barrel. See `docs/architecture.md` for examples and shared ownership.
- Files in `src/app/` only declare routes and render screens exported by `@/features/*`. Do not import feature implementation files from routes. No API calls or business logic there.
- Keep each feature's route entry files together in an Expo Router route group such as `src/app/(seller)/` or `src/app/(product)/`. Route groups use parentheses so organizing files does not add a URL segment. Do not scatter a feature's routes across the `src/app/` root.
- Keep route groups aligned with feature ownership (`(seller)` routes render `features/seller` screens). Put shared or cross-feature entry routes at the root only when they have no natural feature group. Do not create nested route groups just for visual nesting; add URL-bearing folders only when that URL hierarchy is part of the product.
- Route ownership (phase 6): `(product)` owns catalog, search, QR and product detail; `(marketplace)` owns shops; `(account)` owns support and account security; `(notifications)`, `(orders)`, `(cart)` and `(vouchers)` own their matching routes. `legal` keeps its URL-bearing folder. Register each group once in `RootNavigator` and keep a group `_layout.tsx` for its stack or slot. `(cart-overlays)` is the address-book exception: its root registration owns `transparentModal`, and its layout uses `Slot` to avoid an opaque nested stack.
- Keep access guards at the group level only when every route has the same policy. Mixed-access groups such as `(account)` and `(notifications)` protect individual screens. The Orders/Profile guest tabs share `MemberRoute` in embedded mode; other member prompts retain their existing headers and safe areas. Preserve public URLs, route parameters, deep links and Back behavior when moving routes.
- Use the `@/` alias for source imports and `@/assets/` for assets. Do not add redundant aliases or explicit `/index` suffixes. Relative asset and stylesheet references may remain.

Shared component groups (phase 2):

- `components/common`: general primitives such as Button, Badge, Checkbox, BottomSheet and SettingRow.
- `components/forms`: form controls, field wrappers and controlled inputs; `forms/Input` contains the existing Input implementation.
- `components/feedback`: toast, confirmation modal, skeleton, permission and empty states.
- `components/product/ProductCard`: ProductCard and its private image, price, summary and promotion parts. Other product components stay in `components/product`.
- `components/layout/navigation`: MainTabsShell and RootNavigator. Keep AppHeader, BottomBar, StackHeader and StartupSplash in their existing groups.
- Prefer imports from the owning component group. Existing `common/index.ts` re-exports are retained for compatibility; do not create additional umbrella barrels.

Shared fixture and domain ownership (phase 4):

- All mock/seed data is managed centrally in `src/fixtures`, grouped by domain (account, farm, home, legal, notifications, orders, products, promotions, seller, shops, stores, images). This includes mocks used by just one feature. Import directly with `@/fixtures/...`; do not create new fixture/data folders inside features or embed demo arrays in hooks/stores.
- Fixture modules must not import feature implementations or feature barrels. Keep real API/session/store logic in features and extract reusable contracts/pure calculations into `types`/`utils` as needed. Do not move live helpers such as avatar URL normalization into fixture files.
- Shared product adapters live in `utils/products`; discount/price formatting in `utils/pricing`; voucher eligibility, totals, status and demo event/clock helpers in `utils/promotions`.
- Shared voucher and store contracts live in `types/voucher.ts` and `types/store.ts`. Keep overlay state in `stores/promotion-overlays.store.ts`, rather than a utility module.
- Media uses `api`, `schemas` and `utils`; Auth session state lives in `auth/store`. Campaign types/actions and voucher actions use their feature's `types`/`utils` directories. Do not change persistence keys when reorganizing these modules.

Seller ownership (phase 5):

- Keep cross-module DTOs and Zod validation in `seller/contracts`, reusable Seller code in `seller/shared`, and use-case implementation in its owning child module. See `features/seller/README.md`.
- `seller/shared` and `seller/contracts` must not import back into Seller child implementation modules. Application-specific application API/query/mutation use cases may be called by Registration and remain owned by Application.
- External UI consumers use `@/features/seller`; external domain/state consumers use `@/features/seller/public`. Keep those two surfaces separate and do not create child-module barrels.
- No active code may import/re-export `seller/deferred`, including type-only or dynamic imports. Keep this directory retained and inactive.

### Naming conventions

- **Files are `kebab-case`**: `query-client.ts`, `use-app-colors.ts`, `use-debounce.ts`, `use-products.ts`. Hooks live in `use-<name>.ts` and export `useXxx` (for example `use-app-colors.ts` exports `useAppColors`).
- Role suffixes use a dot: `<name>.api.ts`, `<name>.schema.ts`, `<name>.keys.ts`, `<name>.store.ts`.
- Stores export `useXxxStore`.
- Component and screen folders that contain an `index.tsx` keep the existing **PascalCase** (`components/common/Button/index.tsx`, `ProductsScreen/index.tsx`). Do not rename them. New standalone component files may be PascalCase (`Badge.tsx`) or kebab-case; follow the folder you are in.
- Do not rename existing files only to satisfy these rules. Apply them to new files.

## File size and splitting

Small files with one responsibility. These rules apply to every file you create or edit.

### Line limits

Counted without blank lines and comments. **Target** is what to aim for. Never exceed **Max**.

| File                                 | Target | Max |
| ------------------------------------ | ------ | --- |
| Route screen in `src/app/`           | 15     | 30  |
| `_layout.tsx`                        | 80     | 150 |
| Screen (`features/*/screens`)        | 180    | 250 |
| Component (`.tsx`)                   | 150    | 200 |
| Hook, API, store, util (`.ts`)       | 80     | 150 |
| Schema, types, query keys, constants | 100    | 200 |

- A component function is at most 100 lines. Any other function is at most 40 lines.
- JSX nesting deeper than 4-5 levels is a sign to extract a component.

### One responsibility per file

- One component per file. The only exception is a private, stateless helper under 15 lines that no other file uses.
- A list item (`renderItem`) always has its own file.
- Split hooks by use case (`use-products.ts`, `use-product-detail.ts`, `use-create-product.ts`), not one hook file per feature.
- In the `products` reference implementation, `ProductItem` belongs in `features/products/components/product-item.tsx`. It is inline there only for brevity; do not copy that.

#### Seller products exception

Within `src/features/seller/products` only, a parent may keep private, module-level
child components in the same file when they have no other consumers and change
together. Simple list items may also be local. Do not declare components inside
render functions. Keep stateful list items, independent business logic, sheets,
portal context bridges and keyboard infrastructure separate. Existing file and
function size limits still apply; never compress JSX to satisfy them.

### Where extracted code goes

| Code to extract                       | Destination                        |
| ------------------------------------- | ---------------------------------- |
| Section of JSX, list item, modal      | `features/<x>/components/`         |
| State, effects, event handlers        | `features/<x>/hooks/use-<name>.ts` |
| Pure functions (formatting, pricing)  | `features/<x>/utils/<name>.ts`     |
| Static options, labels, config arrays | `features/<x>/constants.ts`        |
| Zod schemas and inferred types        | `features/<x>/schemas/`            |

Code used by two or more features moves to `src/components`, `src/hooks`, or `src/utils`, following the placement rules above.

### Split with care

- Plan the files **before** writing. Do not write one large file and split it later.
- Every new file has a name that says what it does. No `part-1.tsx`, `helpers.ts`, or `misc.ts`.
- Do not split only to pass the line count. If a child would need more than about 7 props, move the state into the child or into a hook instead.
- Do not add `index.ts` barrel files other than the feature's public `index.ts`. An optional feature-root `public.ts` is the explicit exception for domain/state exports that must not load UI.

### Existing large files

- Do not make an over-limit file longer. Put new code in a new file.
- Extract only the part your task touches. Do not refactor the rest unless asked; mention it in your report.
- Do not split `lib/axios.ts` or generated files.

Before declaring a task done, check the line count of every file you created or edited.

## Data & API layer

Single rule: **server data belongs to react-query; data created by the app belongs to zustand.**

| Tool                    | Only for                                                                                 | Never for                       |
| ----------------------- | ---------------------------------------------------------------------------------------- | ------------------------------- |
| `lib/axios.ts` (axios)    | Sending HTTP requests. Attaches token, refreshes on 401, logs out when the session ends  | Creating another axios instance |
| `zod`                   | Validating backend responses and form input; types come from `z.infer`                   | Business logic                  |
| `@tanstack/react-query` | Server state: fetch, cache, pagination, mutations                                        | Local UI state                  |
| `zustand`               | Client state shared across screens: session user, theme, language, local-only cart draft | Copies of server data           |
| `utils/token.ts`        | Access and refresh tokens (SecureStore)                                                  | Anything else                   |

### When to use what

| Situation                                              | Use                                                                |
| ------------------------------------------------------ | ------------------------------------------------------------------ |
| Fetch data to display (GET)                            | `useQuery`                                                         |
| Paginated list, infinite scroll                        | `useInfiniteQuery` + `FlashList`                                   |
| Create, update, delete                                 | `useMutation`, then `invalidateQueries` for affected keys          |
| Logged-in user / session                               | `authStore` (zustand) + login mutation; tokens in `utils/token.ts` |
| Theme, language, onboarding flag                       | zustand with MMKV persistence                                      |
| Cart stored on the backend                             | react-query (server state)                                         |
| Cart kept only on device until checkout                | zustand                                                            |
| State used by a single screen (modal open, typed text) | `useState`                                                         |
| Validate a backend response                            | `schema.parse(...)` inside the `features/<x>/api` function         |
| Validate a form                                        | zod schema + `react-hook-form` (`zodResolver`)                     |
| Search while typing                                    | `useDebounce` before the value goes into the query key             |
| Data needed right after a mutation                     | `invalidateQueries` or `setQueryData`; never write it to zustand   |

### Data flow (one direction)

```
Screen / Component
  -> hook (react-query)          features/x/hooks
     -> api function             features/x/api
        -> lib/axios.ts (axios)    -> backend
     <- zod parse                features/x/schemas
  <- typed data
```

Each layer calls only the layer directly below. Components never call `lib/axios` or `features/*/api` directly; they go through a hook.

### Rules per layer

**`lib/axios.ts`**

- The only place that calls `axios.create` (plus the existing `authClient` used for refresh).
- `getWithSession` marks authenticated GET requests. The request interceptor attaches the matching storefront token to these requests and `/auth/session` or `/auth/logout`. Public requests do not automatically receive a token.
- Refresh is limited to session-bound 401 responses with `INVALID_SESSION`, guarded by token generation and rotating-refresh state. Network failures do not automatically log out. Features must not implement token refresh themselves.
- `postWithBearer` is the existing multipart-upload entry point; use the Media feature instead of implementing upload headers in UI.
- Do not import `axios` in features. Exception: `axios.isAxiosError` for type checks.
- Read/write tokens only through `utils/token.ts`.

**`features/<x>/schemas`**

- Every backend response and every form input has a zod schema. Derive types with `z.infer`; never hand-write a duplicate type.
- Be tolerant where the backend is loose: `.optional()`, `.nullable()`, `z.coerce.number()` for numbers that may arrive as strings.

**`features/<x>/api`**

- Plain async functions: call `api`, unwrap the endpoint response envelope (`data?.data ?? data` where appropriate; the HTTP client does not unwrap responses), `schema.parse`, return typed data.
- No hooks, no zustand. Use `params` for query strings, never string concatenation.

**`features/<x>/hooks`**

- All `useQuery` / `useInfiniteQuery` / `useMutation` live here.
- Query keys come from the feature's `<name>.keys.ts` factory, never written inline in components.
- Queries that need a login get `enabled: !!user` (guests must not fire them).
- Mutations must `invalidateQueries` the right keys on success.
- Do not swallow errors in `try/catch`; let react-query hold them. Do not retry on 401 (already configured in `lib/query-client.ts`).

**`features/<x>/store`**

- Create a store only for shared client state. Keep it small. Use selectors: `useAuthStore((s) => s.user)`.
- Use `persist` + `partialize` so transient flags are not saved. Outside React use `useXStore.getState()`.

**Components and screens**

- Use the feature's hooks only. Never import `axios` or `lib/axios`.
- Always handle four states: loading, error, empty, data. Show errors with `getErrorMessage(error)`.

### Error handling

- 401 is handled in `lib/axios.ts`. Guests receive the raw 401; the screen shows "Vui lòng đăng nhập".
- Network errors (no `response`) keep the session and allow retry.
- zod validation failure means the backend returned an unexpected shape: log in DEV, show a generic message, never crash.
- Never log tokens, passwords, or request bodies.

### Forbidden

- Calling `axios.get/post` or `fetch` from components, hooks, or features.
- Creating a new `axios.create` outside `lib/axios.ts`.
- Attaching `Authorization`, refreshing tokens, or handling 401 inside a feature.
- Storing tokens in zustand, `useState`, MMKV, or AsyncStorage.
- Copying `useQuery` data into zustand or `useState` as a second source of truth.
- Hand-written types that duplicate a zod schema.
- Inline query keys in components.
- `useEffect` + `useState` to fetch data.
- Deep imports into another feature's internals.

### Reference implementation: feature `products`

Use this as the template when adding a feature.

`features/products/schemas/product.schema.ts`

```typescript
import { z } from "zod";

export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.coerce.number(),
  image: z.string().nullable().optional(),
});
export type Product = z.infer<typeof productSchema>;

export const productPageSchema = z.object({
  items: z.array(productSchema),
  page: z.number(),
  totalPages: z.number(),
});
export type ProductPage = z.infer<typeof productPageSchema>;
```

`features/products/api/product.api.ts`

```typescript
import api from "@/lib/axios";
import { productPageSchema, type ProductPage } from "../schemas/product.schema";

export const productApi = {
  getList: async (params: {
    page: number;
    limit?: number;
    keyword?: string;
  }): Promise<ProductPage> => {
    const { data } = await api.get("/products", {
      params: { limit: 10, ...params, keyword: params.keyword || undefined },
    });
    return productPageSchema.parse(data?.data ?? data);
  },
};
```

`features/products/hooks/product.keys.ts`

```typescript
export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (keyword: string) => [...productKeys.lists(), keyword] as const,
  detail: (id: string) => [...productKeys.all, "detail", id] as const,
};
```

`features/products/hooks/use-products.ts`

```typescript
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { productApi } from "../api/product.api";
import { productKeys } from "./product.keys";

export const useProducts = (keyword = "") =>
  useInfiniteQuery({
    queryKey: productKeys.list(keyword),
    queryFn: ({ pageParam }) =>
      productApi.getList({ page: pageParam, keyword }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.totalPages ? last.page + 1 : undefined,
    placeholderData: keepPreviousData,
  });
```

`features/products/screens/product-list-screen.tsx` (UI follows the design system: FlashList, expo-image, tokens, Vietnamese copy)

```tsx
import { useMemo, useState } from "react";
import { ActivityIndicator, Text, TextInput, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { Image } from "expo-image";
import { useAppColors } from "@/hooks/use-app-colors";
import { useDebounce } from "@/hooks/use-debounce";
import { getErrorMessage } from "@/lib/api-error";
import { useProducts } from "../hooks/use-products";
import type { Product } from "../schemas/product.schema";

const ProductItem = ({ item }: { item: Product }) => (
  <View className="flex-row gap-3 rounded-lg bg-surface p-3">
    <View className="h-16 w-16 overflow-hidden rounded-md bg-surface-container">
      {item.image ? (
        <Image
          source={{ uri: item.image }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
        />
      ) : null}
    </View>
    <View className="flex-1 justify-center">
      <Text numberOfLines={2} className="font-vietnam text-title-md text-ink">
        {item.name}
      </Text>
      <Text
        className="font-vietnam text-body-emphasis text-primary"
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {item.price.toLocaleString("vi-VN")}đ
      </Text>
    </View>
  </View>
);

export function ProductListScreen() {
  const colors = useAppColors();
  const [keyword, setKeyword] = useState("");
  const debounced = useDebounce(keyword);
  const q = useProducts(debounced);

  const products = useMemo(
    () => q.data?.pages.flatMap((p) => p.items) ?? [],
    [q.data],
  );

  if (q.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (q.isError) {
    return (
      <View className="flex-1 items-center justify-center gap-2 bg-canvas px-6">
        <Text className="font-vietnam text-body-md text-muted">
          {getErrorMessage(q.error)}
        </Text>
        <Text
          onPress={() => q.refetch()}
          className="font-vietnam text-label-lg text-primary"
        >
          Thử lại
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-canvas">
      <TextInput
        value={keyword}
        onChangeText={setKeyword}
        placeholder="Tìm sản phẩm hữu cơ..."
        placeholderTextColor={colors.muted}
        className="m-4 h-12 rounded border border-border bg-surface px-3 font-vietnam text-body-md text-ink"
      />
      <FlashList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ProductItem item={item} />}
        ItemSeparatorComponent={() => <View className="h-2" />}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        ListEmptyComponent={
          <Text className="mt-8 text-center font-vietnam text-body-md text-muted">
            Chưa có sản phẩm
          </Text>
        }
        ListFooterComponent={
          q.isFetchingNextPage ? (
            <ActivityIndicator color={colors.primary} className="my-4" />
          ) : null
        }
        refreshing={q.isRefetching && !q.isFetchingNextPage}
        onRefresh={() => q.refetch()}
        onEndReached={() => {
          if (q.hasNextPage && !q.isFetchingNextPage) q.fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
}
```

Check the installed FlashList major version in its docs for required props (for example `estimatedItemSize` was required in v1 and removed in v2). The "Thử lại" link should become the shared Button component once it exists.

### Checklist: adding a new API

1. Decide server state vs client state (table above).
2. Add or update the zod schema in `features/<x>/schemas` and infer the type.
3. Add the function in `features/<x>/api/<x>.api.ts`: call `api`, unwrap, `schema.parse`.
4. Add keys to `<x>.keys.ts`.
5. Add the hook in `features/<x>/hooks`. Mutations must invalidate affected keys. Add `enabled` if login is required.
6. Build UI with the hook: handle loading, error, empty, data. Use the design tokens, and `FlashList` for long or dynamic lists (see "Lists" under Component rules).
7. Export only what external consumers need: UI from `features/<x>/index.ts`, domain/state APIs from `features/<x>/public.ts` when UI isolation is required.
8. Run lint and typecheck.

## Storage

Two storages, two purposes. Do not mix them.

| Storage             | Module                  | Use for                                                             | Notes                                                                                            |
| ------------------- | ----------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `expo-secure-store` | `utils/secure-store.ts` | Access/refresh tokens, other secrets, small PII                     | Async. Keep values small (about 2 KB). Keys may only contain letters, digits, `.`, `-`, `_`      |
| `react-native-mmkv` | `utils/mmkv.ts`         | Theme choice, language, onboarding flags, light non-sensitive cache | Synchronous. Check the docs for the installed MMKV major version (API differs between v3 and v4) |

Rules:

- Tokens only in SecureStore, only through `utils/token.ts`. Never in MMKV, zustand, or react-query.
- Zustand `persist` for non-sensitive stores (theme, language) uses an MMKV adapter. Stores that hold sensitive data use the SecureStore adapter.
- Do not persist the react-query cache into SecureStore. If cache persistence is ever needed, ask first.
- Name the SecureStore helper object `secureStore` (not `storage`) so it is not confused with MMKV.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- iOS uses `NativeTabs` from `expo-router/native-tabs` to preserve the system tab bar and Liquid Glass. Keep translated labels, SF Symbols, and the established route order.
- Android uses JavaScript `Tabs` in `src/app/(tabs)/_layout.android.tsx` with `AndroidBottomTabBar`, providing a rounded bar and restrained pressed colors. Web keeps its existing JavaScript `Tabs` and `BottomTabBar` in `_layout.web.tsx`.
- Native tabs manage iOS bottom safe area. The Android and web custom bars manage their own bottom safe area. Do not add a manual glass/blur layer around iOS Native Tabs.
- Docs: https://docs.expo.dev/router/introduction.md

### Guests and protected routes

- Guests can browse public content (products, categories). Login is required for private areas (profile, orders, checkout). Gate those with Expo Router protected routes (check the docs for the SDK 58 API), not with scattered `if (!user)` checks in screens.
- Register a feature route group once in the root layout. Apply a shared access guard to the group when all its routes have the same access requirement; put feature-specific Stack options in that group's `_layout.tsx`. Do not add one root `Stack.Screen` entry per screen in a feature group.
- Route files are thin adapters: export the owning feature screen and pass only route params through Expo Router. Keep screen implementation, data loading, and state in `features/<feature>/`. Use route groups to organize files, not to rename public paths accidentally.
- Before adding a route, check for an existing feature group and route name. Add it to that group, preserve established paths and params unless a URL change is explicitly requested, and update internal links only when the route contract intentionally changes.
- When finishing routing changes, verify that every route file is in the intended group, root layout declares the group once, protected access is still correct, and typed routes/typecheck pass.
- `useSessionBootstrap` registers `setOnLogout(...)` from `lib/axios.ts` and cleans up the registration. Its callback uses `resetSession` to clear pending member actions, cart state, the query cache and the session. Preserve the existing navigation behavior; there is no `resetLogoutFlag()` API.
- Wait for zustand hydration before rendering routes that depend on the session.

## Environment variables

- Define and validate them in `src/config/env.ts`. Only `EXPO_PUBLIC_*` variables are readable in the app.
- `EXPO_PUBLIC_*` values are bundled into the app and visible to anyone. Never put secrets or private keys there.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Platform rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries. Before adding a dependency, check `package.json` for something already installed and the Expo docs for a recommended module: https://docs.expo.dev/versions/latest/index.md

## Component rules

### Lists

- Use **FlashList** for any list that is **long or dynamic**: data from an API, paginated or infinite lists, lists that grow with user data (products, orders, notifications, search results, cart items).
- A **short, fixed list** may be rendered with `ScrollView` + `.map()` (or a horizontal `FlatList`): a handful of items known at build time, such as Home sections, category chips, banners, or static carousels. Keep it under about 10 items.
- If a short list's source becomes API-driven or can grow, switch it to FlashList.
- Do not nest two vertical scroll views inside each other. If a screen mixes sections with a long list, make the long list the scroll container and put the sections in its header/footer.

### Other component rules

- Use `expo-image` (not RN `Image`) for photography.
- Store tokens and secrets in `expo-secure-store`, never in MMKV.

## Design system rules

`DESIGN.md` is the source for visual design intent. It was written in a web-style vocabulary (CSS, rem, box-shadow), but this app is React Native + NativeWind. Apply the rules below.

### Where color values live (source of truth)

- **Implemented colors live in `global.css`** as RGB-channel CSS variables (`--color-*`), light in `:root`, dark in `.dark:root`. `tailwind.config.js` maps them to Tailwind utilities. These match the hex values in the PROSE sections of `DESIGN.md` (for example primary `#006B35` = `0 107 53`; dark canvas `#121614` = `18 22 20`).
- The YAML frontmatter `colors` / `colors-dark` in `DESIGN.md` is a Material-style map with DIFFERENT hex values (for example primary `#005026`). Do NOT use those hex values and do not mix the two. Ignore the frontmatter colors for implementation.
- Never hard-code hex/rgb colors in components. Use the Tailwind tokens below. If a needed color has no token, add a `--color-*` variable to BOTH `:root` and `.dark:root` in `global.css`, map it in `tailwind.config.js`, using the value from `DESIGN.md` prose, then use the token.
- Exception for props that cannot take a className (for example `lucide-react-native` icon `color`, `ActivityIndicator` color, `placeholderTextColor`, reanimated styles, shadow colors): do NOT hard-code hex in each component. Read colors from one shared hook (`useAppColors()` in `src/hooks/use-app-colors.ts`, which returns values matching `global.css` for the current scheme). Reuse it; do not create a second color hook.
- Not yet tokenized, add only when a component needs it: Luminous Highlight `#00E676` (dark micro-accents, glow, live status), Deep Forest brand `#006B35` in dark (badges, premium tiers; currently only available as `secondary-container` in dark).

### Available color tokens (Tailwind utilities)

Use as `bg-*`, `text-*`, `border-*`, etc. Alpha works (`bg-primary/20`).

- Backgrounds: `canvas` (screen background), `surface` (cards), `surface-soft`, `surface-container-lowest|low|(default)|high|highest`, `surface-variant`
- Text: `ink` (primary text, same as `on-surface`), `muted` (secondary text, same as `on-surface-variant`)
- Borders: `border`, `border-strong`
- Brand: `primary` / `on-primary`, `primary-container` / `on-primary-container`, `secondary` / `on-secondary`, `secondary-container` / `on-secondary-container`, `tertiary` / `on-tertiary`
- Errors: `danger` / `on-danger`, `danger-container` / `on-danger-container` (note: named `danger`, NOT `error`)

Rules:

- Use semantic tokens so light/dark switch automatically. Do NOT write `dark:` color overrides for colors that already have a token.
- Use `text-ink` / `text-muted` for text. Do not use `text-black`, `text-gray-*`, or `text-white` for themed text.
- Do not use default Tailwind palette colors (`green-500`, `gray-200`, ...). They are not part of the design system.

### Themes (light / dark)

- Support three user choices: light, dark, system. **Default is system** (follow device appearance, including live changes while the app is running). Persist the user's choice across launches (MMKV is fine; it is not sensitive).
- Dark mode is class-based (`darkMode: "class"`). Switch themes through NativeWind's color-scheme API; check the NativeWind 4.2 docs for the exact API instead of toggling classes by hand.
- Never mix light and dark tokens on one screen. Dark mode: never use font weights below 400.

### Typography

- Only font: **Be Vietnam Pro** (Regular 400, Medium 500, SemiBold 600, Bold 700), files in `assets/fonts`, loaded in the root Expo Router layout before the app is shown. Do not add other fonts.
- Style text with `font-vietnam` plus ONE `text-*` size token from `tailwind.config.js`: `display-xl`, `display-lg`, `headline-lg`, `headline-lg-mobile`, `headline-md`, `headline-sm`, `title-md`, `body-lg`, `body-md`, `body-emphasis`, `body-sm`, `label-lg`, `label-md`, `label-sm`. Each carries size, line height, letter spacing, and weight. Do not set raw `fontSize` / `lineHeight` manually when a token exists.
- React Native does not pick a font file from `fontWeight` alone for custom fonts. Before changing text styles or font loading, check how the font files are registered in the root layout and follow the existing approach. Do not assume weights work automatically.
- Dense numbers (VND prices, weights) should use tabular figures when available (`fontVariant: ['tabular-nums']`).

```tsx
<Text className="font-vietnam text-headline-md text-ink">Sản phẩm hữu cơ</Text>
<Text className="font-vietnam text-body-md text-muted">Rau củ tươi, có nguồn gốc rõ ràng.</Text>
```

### Radii

Configured values: `rounded` = 8px (buttons, inputs), `rounded-md` = 12px, `rounded-lg` = 16px (cards, sheets, dialogs), `rounded-xl` = 24px, `rounded-full` for pills (chips, badges, status tags). Note: DESIGN.md's `rounded-xl` for the dark primary button means this 24px token; follow `DESIGN.md` component specs.

### Translate web terms to React Native

| `DESIGN.md` says                    | Do this in the app                                                                                                                                                                                                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rem`                               | 1rem = 16px                                                                                                                                                                                                                                       |
| `box-shadow`, glow                  | Check the shadow support for RN 0.88 in the docs (Android also uses `elevation`). Do not assume CSS shadows work. Prefer tonal layering (surface tokens) over shadows.                                                                            |
| backdrop blur / translucent scrim   | Use opaque or semantic translucent surface tokens by default. The Android tab bar is the exception: use `expo-blur` with `BlurTargetView` and a light surface tint; do not apply `expo-glass-effect` or a custom blur overlay to iOS Native Tabs. |
| `env(safe-area-inset-bottom)`       | `react-native-safe-area-context` (`useSafeAreaInsets` / `SafeAreaView`)                                                                                                                                                                           |
| `1.5px` / hairline borders          | RN `borderWidth`; `StyleSheet.hairlineWidth` for hairlines                                                                                                                                                                                        |
| hover / pressed states              | Use `Pressable` pressed/focus states; hover does not apply on touch                                                                                                                                                                               |
| Breakpoints (<640, 640-1024, >1024) | `useWindowDimensions`; mobile is the primary target                                                                                                                                                                                               |
| gradient (freshness gauge)          | `expo-linear-gradient`                                                                                                                                                                                                                            |

### Layout and components

- Mobile-first, thumb-reach layout. Spacing follows the 8pt system (4pt half-steps for compact metadata).
- Interactive controls are at least 48px tall (buttons, inputs).
- No heavy drop shadows. Depth comes from tonal layering of surfaces.
- On iOS 26+, use Expo Router Native Tabs and let the system render Liquid Glass. Older iOS versions use `LegacyIosTabs` with the custom blurred `IosGlassTabBar`. Android uses `AndroidBottomTabBar`; web uses `BottomTabBar`.
- Implement components exactly as specified in the "Components" section of `DESIGN.md` (buttons, chips, product cards, inputs, selection controls, bottom navigation, Produce Origin Tracker). Build each once as a reusable component in `src/components` and reuse it; do not re-style per screen. Merge classNames with the existing `clsx` + `tailwind-merge` helper (`src/lib/cn.ts`; look for it before creating a new one).

### Language

- UI copy is **Vietnamese** with full diacritics (for example "Thêm vào giỏ", "Sản phẩm hữu cơ"). Never strip diacritics. Avoid fixed heights that clip accents.
- Code, identifiers, and comments are in English.

## Definition of done

- `npx expo lint` and `npx tsc --noEmit` pass.
- Data flows through the layers above: hook -> `features/*/api` -> `lib/axios.ts`, responses validated with zod, query keys from the factory, no server data copied into zustand.
- UI matches `DESIGN.md` in BOTH light and dark themes (except the bottom bar, which follows the docked decision above).
- No hard-coded colors, fonts, or radii in components; only the tokens above.
- No new dependency added without `npx expo install` and a check of Expo-recommended modules.
- `lib/axios.ts` is unchanged unless the task explicitly required it.

<!-- cabano:start -->
## Sharing this app with Cabano

To share a live, tappable build of this iOS app (or to check reviewer feedback), use the Cabano CLI with `--json`:

- Share: `npx -y cabano share --json` from the app folder (builds for the iOS Simulator, uploads, prints `share_url`).
- Update the same link afterwards: `npx -y cabano share --preview <id> --json` — reuse the preview id instead of creating new links.
- Feedback: `npx -y cabano feedback <id> --json`, fix the code, share to the same preview, then `npx -y cabano resolve <id> <comment-id> --note "what changed"`.
- Build errors: fix them and rerun the same command. React Native/Expo: add `--configuration Release`. `localhost` APIs aren't reachable from the cloud simulator.
- No API key: ask the user for one from https://cabano.app/console/api-keys, then `npx -y cabano login <key>`.

Reference: https://cabano.app/docs/cloud
<!-- cabano:end -->

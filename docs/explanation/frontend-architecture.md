# Frontend Architecture

The frontend is a React 19 + TypeScript single-page app built with Vite. It is a
**declarative client**: it renders whatever the backend returns and never duplicates
business logic (totals and Overdue status come from the API).

## Technology choices

| Concern       | Choice                                 | Why                                                                                                         |
| ------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| UI components | **MUI (Material UI) + MUI X DataGrid** | Batteries-included, accessible components; DataGrid gives server-side sort/filter/pagination out of the box |
| Server state  | **TanStack Query**                     | Caching, background refetch, request de-duplication                                                         |
| Forms         | **React Hook Form + Zod**              | Declarative validation that mirrors the backend rules                                                       |
| Routing       | **React Router**                       | Declarative routes with symmetric `ProtectedRoute` / `GuestRoute` guards                                    |
| HTTP          | **Axios** (single instance)            | One place for the base URL and the JWT interceptor                                                          |
| Notifications | **notistack**                          | MUI-native toasts for success/error feedback                                                                |

## Folder structure

The structure separates _reusable_ code from _page-specific_ code, and _instances_
from _pure helpers_:

```
src/
  app/         # composition: providers, MUI theme, router
  lib/         # long-lived instances: api-client, query-client, token-storage, env
  utils/       # pure functions (formatMoney, formatDate)
  context/     # cross-cutting React state (auth provider + its data calls)
  hooks/       # reusable hooks (useAuth, useObjectState, useDebouncedValue,
               #   useDebouncedSearch, useSearchParamsState, useSyncParamsToUrl)
  components/  # reusable UI: layout/, form/
  pages/       # page-specific UI, colocated pure helpers, and per-domain api/
    login/
    invoices/{list,detail,create,components,api}/
  types/       # domain types, split by area (auth, invoice, common)
```

Guiding rule: **create an abstraction only when there is a real reusable pattern.**
The RHF-bound `FormTextField` earns its place (used by login and create, encapsulates
controller + error wiring); the invoice list uses MUI's DataGrid directly rather than
wrapping it in a pass-through component.

## Authentication on the client

- The `AuthProvider` hydrates the session on load: if a token exists it calls
  `GET /auth/me` to restore the user, otherwise it stays logged out.
- A single Axios interceptor attaches the `Bearer` token and, on any `401`, clears the
  token and emits an event the provider listens for — forcing a clean logout.
- Two symmetric route guards keep auth logic out of the pages: `ProtectedRoute`
  redirects unauthenticated users to `/login`, and `GuestRoute` redirects already
  authenticated users away from `/login`. The invoice list is the default landing page
  after login.

## List state and the URL

The invoice list's filter/sort/pagination is held in **local component state** (the
source of truth that renders the UI and drives the server-side query). The URL is a
_mirror_ of that state, not a controller of it:

- On first load, the state is **seeded once** from the URL query string
  (`readInitialParams` + a pure `parseInvoiceListParams`), so deep links and refreshes
  restore the view.
- After that, `useSyncParamsToUrl` keeps the URL up to date with the state as it
  changes (using `history.replace`, so it does not pollute the back stack).

The generic mechanism is deliberately split from the invoice-specific config:
`useObjectState` holds the state, `useSearchParamsState` is the low-level URL read/write
primitive, `useSyncParamsToUrl` is the state→URL mirror, and only the tiny
`parseInvoiceListParams` knows about invoice fields. None of these hooks knows anything
about invoices except the last one.

## Conventions (why the code is predictable)

Every feature follows the same shape, so a reviewer who reads one feature can predict
the others:

- **Thin page → feature hook → generic mechanism.** Pages render; feature logic lives in
  colocated hooks/helpers; genuinely reusable mechanisms live in `hooks/`, `lib/`, or
  `utils/`. A pattern is extracted the moment it is reused or is reusable by nature —
  never speculatively.
- **Data fetching** always goes through a TanStack Query hook in the feature's `api/`
  folder, backed by a small query-key factory. No component calls `axios`/`fetch`
  directly; all HTTP flows through the single `lib/api-client` instance.
- **Forms** are always React Hook Form + a Zod resolver + the shared `FormTextField`,
  and surface submit errors the same way (`setError('root', …)` rendered by
  `FormErrorAlert`).
- **Placement rules:** `lib/` = long-lived instances, `utils/` = pure functions,
  `hooks/` = reusable hooks, `context/` = cross-cutting state, and anything tied to one
  domain lives with that domain (e.g. the invoice `StatusBadge` lives under
  `pages/invoices/components/`, not in a shared `common/`).

## Related docs

- [Architecture Overview](architecture.md)
- [Testing Strategy](../reference/testing.md) — how the frontend is tested
- [Authentication](authentication.md)

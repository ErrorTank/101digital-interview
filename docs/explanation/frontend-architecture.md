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
| Routing       | **React Router**                       | Declarative routes and a nested protected-route guard                                                       |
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
  hooks/       # reusable hooks (useAuth, useDebouncedValue)
  components/  # reusable UI: layout/, form/, common/
  pages/       # page-specific UI, colocated hooks, and per-domain api/
    login/
    invoices/{list,detail,create,api}/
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
- `ProtectedRoute` redirects unauthenticated users to `/login`; the invoice list is the
  default landing page after login.

## List state in the URL

Search, status filter, sort field/order, and pagination are stored in the URL query
string. This makes the list view shareable and back/forward friendly, and it is the
single source of truth that drives the server-side query.

## Related docs

- [Architecture Overview](architecture.md)
- [Testing Strategy](../reference/testing.md) — how the frontend is tested
- [Authentication](authentication.md)

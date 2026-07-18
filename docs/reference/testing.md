# Testing Strategy

Testing follows a simple principle: **tests should resemble how the software is
actually used.** For a backend, "the user" is an HTTP client, so most confidence comes
from exercising the real API against a real database. Pure logic is covered by fast,
isolated unit tests.

## Two layers

### 1. Unit tests — pure domain logic

Location: `src/invoices/domain/*.spec.ts`

These cover the pure functions with no I/O and no mocking:

- `calculateTotals` — subtotal, tax, discount, total, balance, and rounding.
- `deriveDisplayStatus` — the Overdue derivation rules.

Run:

```bash
pnpm test
```

### 2. API tests — real HTTP against a real database

Location: `test/*.e2e-spec.ts`

Each suite starts a **throwaway PostgreSQL container** (Testcontainers), boots the
full Nest application, and drives it through real HTTP requests with `supertest`.
Nothing is mocked — the request travels through the controller, service, validation,
guards, and TypeORM into a real database, exactly as it does in production. The
container is created before the suite and destroyed afterwards, so the run is fully
self-contained.

Run (requires Docker):

```bash
pnpm test:e2e
```

The API suites cover the authentication flow and the full invoice lifecycle —
creation (including server-side totals, validation rules, and duplicate handling),
retrieval by id, and the list endpoint's search, status filtering, sorting, and
pagination — along with the key create-then-list workflow. The tests themselves are
the source of truth for the exact cases.

## Why this shape

- **Unit tests** are reserved for genuinely isolated logic where they add value and
  run instantly.
- **API tests** are the primary source of confidence: they verify behaviour the way a
  client experiences it, and catch integration issues (validation, guards, SQL,
  constraints) that mocked unit tests would miss. For a backend, an "integration" test
  and an "end-to-end" test through HTTP are the same thing — so a single API test
  satisfies the specification's "integration or end-to-end" requirement.

Browser-based end-to-end tooling (Cypress, Playwright) is intentionally **not** used —
it is outside the specification's scope for this backend-focused testing requirement.

## Frontend tests — user behaviour

Location: `frontend/src/**/__tests__/*.test.tsx` (colocated with the code under test).

The frontend is tested with **Vitest + React Testing Library**, following the guiding
principle that _tests should resemble how a user actually uses the app_. Tests render
real pages, interact through the accessibility tree (roles, labels, text) with
`user-event`, and assert on what the user sees — never on component internals, state,
or props.

The network boundary is mocked with **MSW (Mock Service Worker)**: the app's real
Axios client, TanStack Query hooks, forms, and routing all run unchanged; only the HTTP
responses are stubbed by a small in-memory backend that mirrors the real API contract
(search, filter, sort, pagination, validation, and conflict handling). This gives
integration-level confidence without a running backend.

Covered flows: signing in and being redirected, rejected credentials and field
validation, the protected-route guard redirecting unauthenticated users, listing with
search/filter/sort/pagination, viewing invoice detail, and the create flow (success +
redirect, validation, and duplicate handling). Pure helpers (`formatMoney`,
`formatDate`) have small unit tests.

Run:

```bash
pnpm --filter frontend test           # run once
pnpm --filter frontend test:coverage  # with coverage
```

## Related docs

- [Business Logic](../explanation/business-logic.md) — the rules under test
- [Frontend Architecture](../explanation/frontend-architecture.md) — what the FE tests exercise
- [Development & Tooling](development.md) — all commands

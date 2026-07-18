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

Run (unit tests only):

```bash
pnpm --filter backend test:unit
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
pnpm --filter backend test:e2e
```

Both backend suites (unit + API) run together with `pnpm test:be`.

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
  and an "end-to-end" test through HTTP are effectively the same thing, so the API
  tests cover both.

Browser-based end-to-end tooling (Cypress, Playwright) is intentionally **not** used —
the backend is exercised through HTTP and the frontend through the user's perspective,
which together give integration-level confidence without the cost of a full browser
suite.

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

Coverage spans the main user journeys — authentication and route guards, the invoice
list, detail, and creation — exercising both success and failure paths. Pure helpers
have small unit tests.

Run:

```bash
pnpm test:fe                          # run once
pnpm --filter frontend test:coverage  # with coverage
```

## Related docs

- [Business Logic](../explanation/business-logic.md) — the rules under test
- [Frontend Architecture](../explanation/frontend-architecture.md) — what the FE tests exercise
- [Development & Tooling](development.md) — all commands

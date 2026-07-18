# Principles & Best Practices

A consistent set of engineering principles guided every decision in this project, and
each part of the stack follows the idioms recommended by its own framework.

## Guiding principles

- **KISS** — the simplest design that fully meets the requirement. Complexity is added
  only when it earns its keep (e.g. MUI's DataGrid is used directly rather than wrapped
  in a needless abstraction).
- **DRY** — one source of truth for each concept: a single Axios instance and JWT
  interceptor, shared formatting helpers, one Prettier config for the whole repo, and
  the backend as the sole owner of business calculations.
- **Declarative programming** — behaviour is expressed as configuration and pure
  functions: declarative routes and validation schemas, pure domain functions for
  totals and Overdue status, and components that render from data.
- **Functional programming** — the natural result of the declarative style: alongside
  the configuration objects (routes, Zod/`class-validator` schemas, DataGrid columns),
  the work is carried out by small **pure functions** that take input and return output
  with no side effects — `calculateTotals`, `deriveDisplayStatus`, `parseInvoiceListParams`,
  `formatMoney`. State is transformed immutably (e.g. `useObjectState`'s spread-based
  updates) rather than mutated. Pure functions are trivial to test and reason about,
  which is why the domain logic needs no mocks.
- **Single Responsibility** — small, focused units. Instances live in `lib/`, pure
  helpers in `utils/`, cross-cutting state in `context/`, and each page owns its own
  local hooks and data access.
- **Simplicity over over-engineering — but reliable** — the system is designed to work
  like a maintainable whole: consistent API envelopes, fail-fast configuration
  validation, guarded routes, and meaningful tests — without speculative layers.

These principles are not applied in isolation; they reinforce one another. Declarative
configuration is executed by pure functions (functional programming); pure functions
have a single responsibility and are duplicated nowhere (SRP + DRY); and keeping each
unit small and side-effect-free is what keeps the whole thing simple. The result is an
architecture where the same predictable shape repeats across every feature.

## Framework best practices

**Backend (NestJS).** Modular architecture (feature modules for auth, invoices,
health), dependency injection, DTOs with `class-validator` behind a global
`ValidationPipe` (whitelisting unknown fields), a global exception filter for
consistent error shapes, Passport-JWT guards for protected routes, and TypeORM
entities with appropriate constraints and indexes. Money is stored as `numeric(14,2)`;
Overdue is derived at read time, never persisted.

**Frontend (React).** Function components and hooks, server state via TanStack Query
(local UI state kept separate), declarative forms with React Hook Form + Zod, an
accessible component library (MUI), and a clean separation of reusable vs.
page-specific code. The client never recomputes business values.

## Code hygiene

- **Self-documenting code** — clear names and structure carry the intent, so the code
  reads on its own; documentation lives here in `docs/` rather than scattered inline.
- **ESLint + Prettier** enforced consistently across both workspaces, with a Husky +
  lint-staged pre-commit hook so only clean, formatted code is committed.
- **Type safety** end to end — the frontend's API types mirror the backend's DTO
  contracts.

## Testing philosophy

Tests resemble how the software is actually used (see [Testing Strategy](../reference/testing.md)):
the backend is exercised as an HTTP client against a real, ephemeral database; the
frontend is tested through the user's perspective with the network mocked at the
boundary. Coverage is broad on real scenarios rather than padded with trivial
assertions on implementation details.

## Related docs

- [Architecture Overview](architecture.md)
- [Frontend Architecture](frontend-architecture.md)
- [Testing Strategy](../reference/testing.md)

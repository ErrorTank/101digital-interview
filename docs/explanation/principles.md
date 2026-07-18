# Principles & Best Practices

This project was built deliberately, not just to satisfy the checklist. A consistent
set of engineering principles guided every decision, and each part of the stack uses
the idioms recommended by its own framework.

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
- **Single Responsibility** — small, focused units. Instances live in `lib/`, pure
  helpers in `utils/`, cross-cutting state in `context/`, and each page owns its own
  local hooks and data access.
- **Simplicity over over-engineering — but reliable** — the system is designed to work
  like a maintainable whole: consistent API envelopes, fail-fast configuration
  validation, guarded routes, and meaningful tests — without speculative layers.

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

- **No comments in application code** — names and structure carry the intent; the code
  reads as documentation.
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

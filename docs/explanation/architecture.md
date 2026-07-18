# Architecture Overview

SimpleInvoice is a **monorepo** with three cooperating parts: a React frontend, a
NestJS backend, and a PostgreSQL database. The backend owns all business logic and
data; the frontend is a thin, declarative client.

## Why a monorepo

A single repository keeps the frontend, backend, and shared tooling in lock-step:
one install, one set of root commands, one linting/formatting configuration, and one
place to review. It is managed with **pnpm workspaces**. (The specification allows
either a monorepo or two repos; the monorepo was chosen for reviewer ergonomics.)

## Components

| Layer        | Technology                                   | Responsibility                                            |
| ------------ | -------------------------------------------- | --------------------------------------------------------- |
| **Frontend** | React 19, TypeScript, Vite, MUI, React Query | UI, routing, auth session, forms; renders server data     |
| **Backend**  | NestJS 11, TypeORM, Passport-JWT             | REST API, validation, auth, all calculations, persistence |
| **Database** | PostgreSQL 17                                | Durable storage of users and invoices                     |

## Request flow

```
Browser ──HTTP──▶ React app ──Axios(JWT)──▶ NestJS API ──TypeORM──▶ PostgreSQL
                                    ▲                        │
                                    └──── JSON responses ◀───┘
```

1. The user signs in; the backend verifies the password (bcrypt) and issues a **JWT**.
2. The token is stored client-side and attached to every subsequent request.
3. All `/invoices` routes are protected by a **JWT guard**. Unauthenticated requests
   get `401`, and the frontend redirects to the login screen.
4. The backend validates input, performs all money calculations and Overdue
   derivation server-side, and returns consistent JSON envelopes.

## Key design principles

The **backend is the single source of truth**. Totals, balances, and the derived
Overdue status are never computed on the client — the frontend only displays what the
API returns. This keeps business rules in one place and the client simple.

## Related docs

- [Frontend Architecture](frontend-architecture.md)
- [Authentication](authentication.md)
- [Business Logic](business-logic.md)
- [Database Design](../reference/database.md)
- [Principles & Best Practices](principles.md)

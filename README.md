# SimpleInvoice

A full-stack invoicing application: **React** frontend, **NestJS** backend, and a
**PostgreSQL** database, organised as a monorepo and runnable with a single command.

SimpleInvoice supports secure authentication, a searchable/filterable/sortable and
server-paginated invoice list, a detailed invoice view, and invoice creation with all
totals calculated on the server.

> This README is the map. Each topic below lives in its own document under `docs/`.

---

## Quick start

**With Docker (one command from zero):**

```bash
docker compose up --build          # db + backend + frontend
docker compose run --rm seed       # default user + sample invoices
```

- Frontend → http://localhost:8080
- Backend API → http://localhost:3000
- Swagger UI → http://localhost:3000/api/docs

**Without Docker (native dev):**

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
pnpm install
pnpm db:up && pnpm seed
pnpm dev                           # backend :3000 + frontend :5173
```

- Frontend → http://localhost:5173
- Backend API → http://localhost:3000
- Swagger UI → http://localhost:3000/api/docs

**Default login:** `demo@101digital.io` / `Password123!`

Full details in [Installation & Setup](docs/reference/installation.md).

---

## Documentation

### Getting Started

| Topic                                                                           | Description                                               |
| ------------------------------------------------------------------------------- | --------------------------------------------------------- |
| [Installation & Setup](docs/reference/installation.md)                          | Run the stack with and without Docker, environment, ports |
| [Development & Tooling](docs/reference/development.md)                          | Root commands, linting, formatting, pre-commit hooks      |
| [Seeding the Database](docs/reference/seeding.md)                               | Populate sample data and the default user account         |
| [Default Credentials](docs/reference/installation.md#default-login-credentials) | Login used to access the app                              |

### Reference

| Topic                                            | Description                                                 |
| ------------------------------------------------ | ----------------------------------------------------------- |
| [Database Design](docs/reference/database.md)    | Schema, constraints, indexes, and the reasoning behind them |
| [API Reference](docs/reference/api.md)           | Endpoints, query parameters, response and error shapes      |
| [Configuration](docs/reference/configuration.md) | Environment variables and their meaning                     |
| [Testing Strategy](docs/reference/testing.md)    | What is covered (backend & frontend) and how to run it      |

### Explanation

| Topic                                                              | Description                                              |
| ------------------------------------------------------------------ | -------------------------------------------------------- |
| [Architecture Overview](docs/explanation/architecture.md)          | System components, request flow, technology choices      |
| [Frontend Architecture](docs/explanation/frontend-architecture.md) | Routing, auth guard, data fetching, forms and structure  |
| [Authentication](docs/explanation/authentication.md)               | JWT issuance, guards, token configuration                |
| [Business Logic](docs/explanation/business-logic.md)               | Total calculations, Overdue derivation, validation rules |
| [Principles & Best Practices](docs/explanation/principles.md)      | The engineering principles and framework idioms applied  |
| [Assumptions & Decisions](docs/explanation/assumptions.md)         | Notable product and design decisions and their reasoning |
| [Known Limitations](docs/explanation/known-limitations.md)         | Out-of-scope items and honest gaps                       |

---

## Exposed ports

| Service  | Docker                | Native dev            |
| -------- | --------------------- | --------------------- |
| Frontend | http://localhost:8080 | http://localhost:5173 |
| Backend  | http://localhost:3000 | http://localhost:3000 |
| Swagger  | `/api/docs`           | `/api/docs`           |
| Database | localhost:5432        | localhost:5432        |

---

## Repository Layout

```
interview-101/
├── backend/            # NestJS API (auth, invoices, database, seed)
│   └── Dockerfile
├── frontend/           # React application (MUI, React Query)
│   ├── Dockerfile
│   └── nginx.conf
├── docs/               # All project documentation (see index above)
├── docker-compose.yml  # db + backend + frontend (single-command up)
└── README.md           # This file — the documentation map
```

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, MUI + MUI X DataGrid, React Router, TanStack
  Query, React Hook Form, Zod
- **Backend:** NestJS 11, TypeORM, Passport-JWT, class-validator, @nestjs/swagger
- **Database:** PostgreSQL 17
- **Tooling:** pnpm workspaces, ESLint + Prettier, Husky + lint-staged, Vitest, Jest,
  Testcontainers, Docker

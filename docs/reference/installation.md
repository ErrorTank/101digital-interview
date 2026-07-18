# Installation & Setup

SimpleInvoice can be run two ways: fully containerised with Docker (one command), or
natively for development. Both are described below.

## Prerequisites

- **Docker** with Compose v2 (for the containerised path, and for the database)
- **Node.js ≥ 22** and **pnpm** via `corepack enable` (for the native path)

## Environment files

Every configurable value is read from environment variables. Copy the provided
examples before running natively:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

The Docker path supplies its own values through `docker-compose.yml`, so `.env` files
are not required for it. See [Configuration](configuration.md) for every variable.

## Run with Docker (recommended)

From the repository root, a single command builds and starts the whole stack from
zero — database, backend, and frontend:

```bash
docker compose up --build
```

Then seed the database with the default user and sample invoices:

```bash
docker compose run --rm seed
```

| Service  | URL                            | Notes                       |
| -------- | ------------------------------ | --------------------------- |
| Frontend | http://localhost:8080          | Nginx serving the built SPA |
| Backend  | http://localhost:3000          | NestJS REST API             |
| Swagger  | http://localhost:3000/api/docs | Interactive API docs        |
| Database | localhost:5432                 | PostgreSQL 17               |

Stop and remove everything (including the database volume):

```bash
docker compose down -v
```

## Run without Docker (native development)

Start only the database in a container, then run the apps natively:

```bash
pnpm install
pnpm db:up            # PostgreSQL on localhost:5432
pnpm seed             # default user + sample invoices
pnpm dev              # backend (3000) + frontend (5173) together
```

| Service  | URL                            |
| -------- | ------------------------------ |
| Frontend | http://localhost:5173          |
| Backend  | http://localhost:3000          |
| Swagger  | http://localhost:3000/api/docs |

To stop the database afterwards: `pnpm db:down`.

## Default reviewer credentials

| Field    | Value                    |
| -------- | ------------------------ |
| Email    | `reviewer@101digital.io` |
| Password | `Password123!`           |

These are seeded by the seed step and configurable via `SEED_USER_EMAIL` /
`SEED_USER_PASSWORD`.

## Related docs

- [Configuration](configuration.md) — all environment variables and ports
- [Seeding the Database](seeding.md) — what the seed script creates
- [Development & Tooling](development.md) — the full command reference

# Configuration

All environment-specific settings are supplied through environment variables (via
`.env` files). No secrets or connection details are hardcoded in the source. On
startup the backend validates every variable and **fails fast** with a clear message
if anything is missing or malformed.

A template with every key (and no real secrets) lives at `backend/.env.example`.
Copy it to `backend/.env` to run locally.

---

## Backend variables

| Variable             | Required | Default                 | Description                                             |
| -------------------- | -------- | ----------------------- | ------------------------------------------------------- |
| `NODE_ENV`           | no       | `development`           | `development` \| `production` \| `test`                 |
| `PORT`               | no       | `3000`                  | HTTP port the API listens on                            |
| `DB_HOST`            | yes      | —                       | PostgreSQL host                                         |
| `DB_PORT`            | yes      | —                       | PostgreSQL port                                         |
| `DB_USERNAME`        | yes      | —                       | PostgreSQL user                                         |
| `DB_PASSWORD`        | yes      | —                       | PostgreSQL password                                     |
| `DB_NAME`            | yes      | —                       | PostgreSQL database name                                |
| `JWT_SECRET`         | yes      | —                       | Secret used to sign access tokens                       |
| `JWT_EXPIRES_IN`     | no       | `3600`                  | Access-token lifetime in seconds                        |
| `SEED_USER_EMAIL`    | yes      | —                       | Email of the default account created by the seed script |
| `SEED_USER_PASSWORD` | yes      | —                       | Password of the default seeded account                  |
| `CORS_ORIGIN`        | no       | `http://localhost:5173` | Allowed browser origin for the API                      |

## Frontend variables

| Variable            | Required | Default                 | Description                 |
| ------------------- | -------- | ----------------------- | --------------------------- |
| `VITE_API_BASE_URL` | no       | `http://localhost:3000` | Base URL of the backend API |

---

## Validation

Backend variables are validated at boot using `class-validator` against a typed
schema (`config/env.validation.ts`). Numeric variables are coerced from strings and
range-checked (for example, `PORT` must be 1–65535). If validation fails the process
exits immediately with the list of offending variables, so misconfiguration is caught
before the app serves any traffic rather than failing later at runtime.

## Related docs

- [Authentication](../explanation/authentication.md) — how `JWT_*` values are used
- [Database Design](database.md) — how `DB_*` values are used

# Seeding & Default Credentials

The backend ships with a seed script that populates the database with a default
reviewer account and a diverse set of sample invoices, so the app can be evaluated
immediately.

## Run the seed

From the repository root:

```bash
pnpm seed
```

(Equivalent to `npm run seed` inside `backend/`.) The script:

1. Creates the default reviewer user if it does not already exist.
2. Clears and re-inserts the sample invoices, so it is safe to run repeatedly
   (idempotent).

The database must be running first (`pnpm db:up`, or the full `docker compose up`).

## Default credentials

The reviewer account is created from environment variables
(`SEED_USER_EMAIL` / `SEED_USER_PASSWORD`). With the provided defaults:

| Field    | Value                    |
| -------- | ------------------------ |
| Email    | `reviewer@101digital.io` |
| Password | `Password123!`           |

Use these on the Login screen to access the application.

## What gets seeded

- **1 reviewer user** (above).
- **35 invoices**: the Appendix A reference record plus ~34 generated invoices.

The generated data is intentionally diverse so that search, filtering, sorting, and
pagination can all be demonstrated:

- **Statuses** across `Draft`, `Pending`, and `Paid`, with a mix of past and future
  due dates so a number of them derive to **Overdue** at read time.
- **Currencies** across AUD, USD, GBP, and SGD.
- **Invoice dates** spread across several months.
- **Amounts** across a wide range.

All totals are computed with the same server-side logic used by the API, so seeded
data is consistent with data created through the app. See
[Business Logic](../explanation/business-logic.md).

## Related docs

- [Configuration](configuration.md) — the seed-related environment variables
- [Development & Tooling](development.md) — all commands

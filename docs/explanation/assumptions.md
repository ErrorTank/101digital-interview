# Assumptions & Decisions

Where the specification left room for interpretation, these are the choices made and
the reasoning behind them.

## Assumptions

- **Repository style** — a monorepo was chosen (the spec allows either) for simpler
  cloning, running, and reviewing.
- **Customer storage** — customer details are stored as **embedded fields on the
  invoice** rather than a separate `customers` table (the spec explicitly allows
  either). Invoices are point-in-time documents, so denormalising the customer keeps
  reads simple and avoids coupling an invoice to a mutable customer record.
- **Single line item** — as required, each invoice has exactly one line item, but the
  schema models items as a separate 1-to-many table so multiple items are possible
  later without a migration of existing data.
- **Authorization** — "authentication and authorization" is satisfied with JWT
  authentication and a guard on all `/invoices` routes. No role-based access control is
  implemented because the spec describes a single reviewer user and no roles.
- **Overdue is derived** — Overdue is computed at read time (`status != Paid` and
  `dueDate < today`) and never written to the database, exactly as specified.
- **`totalPaid`** — there is no payment feature in scope, so `totalPaid` defaults to 0
  on creation (seed data includes varied paid amounts to exercise balance display).

## Decisions

- **Backend owns all calculations** — subtotal, tax, discount, total, and balance are
  computed server-side; the frontend only displays them.
- **Money as `numeric(14,2)`** — avoids floating-point rounding errors for currency.
- **Configuration is fail-fast** — environment variables are validated at startup, so
  misconfiguration surfaces immediately rather than as a runtime surprise.
- **Component library** — MUI (with MUI X DataGrid) was chosen for accessible,
  batteries-included components, with the DataGrid driving the list in server-side
  mode to honour the server-side pagination requirement.

## Related docs

- [Architecture Overview](architecture.md)
- [Database Design](../reference/database.md)
- [Business Logic](business-logic.md)
- [Known Limitations](known-limitations.md)

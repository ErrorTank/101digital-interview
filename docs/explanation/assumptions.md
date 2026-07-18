# Assumptions & Decisions

These are the notable product and design choices made while building the app, and the
reasoning behind them.

## Assumptions

- **Repository style** — a monorepo keeps cloning, running, and working on the app
  simple with a single install and one set of commands.
- **Customer storage** — customer details are stored as **embedded fields on the
  invoice** rather than a separate `customers` table. Invoices are point-in-time
  documents, so denormalising the customer keeps reads simple and avoids coupling an
  invoice to a mutable customer record.
- **Single line item** — each invoice has exactly one line item, but the schema models
  items as a separate 1-to-many table so multiple items are possible later without a
  migration of existing data.
- **Authorization** — access is protected by JWT authentication with a guard on all
  `/invoices` routes. There is a single user and no roles, so role-based access control
  is not implemented.
- **Overdue is derived** — Overdue is computed at read time (`status != Paid` and
  `dueDate < today`) and never written to the database.
- **`totalPaid`** — there is no payment feature, so `totalPaid` defaults to 0 on
  creation (seed data includes varied paid amounts to exercise balance display).

## Decisions

- **Backend owns all calculations** — subtotal, tax, discount, total, and balance are
  computed server-side; the frontend only displays them.
- **Money as `numeric(14,2)`** — avoids floating-point rounding errors for currency.
- **Configuration is fail-fast** — environment variables are validated at startup, so
  misconfiguration surfaces immediately rather than as a runtime surprise.
- **Component library** — MUI (with MUI X DataGrid) was chosen for accessible,
  batteries-included components, with the DataGrid driving the list in server-side
  mode so pagination, sorting, and filtering all happen on the backend.

## Related docs

- [Architecture Overview](architecture.md)
- [Database Design](../reference/database.md)
- [Business Logic](business-logic.md)
- [Known Limitations](known-limitations.md)

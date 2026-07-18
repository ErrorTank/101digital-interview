# Known Limitations

An honest list of what is intentionally out of scope or could be improved.

- **Schema managed by TypeORM `synchronize`** — the schema is auto-created from
  entities rather than through versioned migrations. This suits local development, but a
  production system would use migrations. `synchronize` is disabled when
  `NODE_ENV=production`.
- **No refresh tokens** — a single JWT access token is issued (expiry configurable,
  default 3600s). There is no refresh-token rotation; when the token expires the user
  signs in again.
- **No production deployment** — the app runs locally via Docker Compose or the native
  dev servers; there is no hosted environment, CI/CD pipeline, or cloud infrastructure
  provisioned.
- **Single line item per invoice** — the data model supports multiple items, but the
  create form and API accept exactly one.
- **No payments workflow** — `totalPaid` / `balanceAmount` are displayed but there is
  no endpoint to record payments; seed data provides varied values for demonstration.
- **Frontend bundle size** — MUI + DataGrid produce a large single JS chunk. Route-level
  code-splitting would reduce initial load but was left out to keep the build simple.
- **Search matches invoice number and customer name only** — other fields are not
  searchable.

## Related docs

- [Assumptions & Decisions](assumptions.md)
- [Architecture Overview](architecture.md)

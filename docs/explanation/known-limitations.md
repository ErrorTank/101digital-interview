# Known Limitations

An honest list of what is intentionally out of scope or could be improved. None of
these affect the specified requirements.

- **Schema managed by TypeORM `synchronize`** — the schema is auto-created from
  entities rather than through versioned migrations. This is ideal for an assessment
  and local development, but a production system would use migrations. `synchronize` is
  disabled when `NODE_ENV=production`.
- **No refresh tokens** — a single JWT access token is issued (expiry configurable,
  default 3600s), as specified. There is no refresh-token rotation; when the token
  expires the user signs in again.
- **No role-based access control** — all authenticated users have the same access.
  Roles were not part of the requirements.
- **Single line item per invoice** — enforced per the spec. The data model supports
  multiple items, but the create form and API accept exactly one.
- **No payments workflow** — `totalPaid` / `balanceAmount` are displayed but there is
  no endpoint to record payments; seed data provides varied values for demonstration.
- **Frontend bundle size** — MUI + DataGrid produce a large single JS chunk. Route-level
  code-splitting would reduce initial load but was left out to keep the build simple.
- **Search matches invoice number and customer name only** — as specified; other fields
  are not searchable.

## Related docs

- [Assumptions & Decisions](assumptions.md)
- [Architecture Overview](architecture.md)

# Database Design

Reference for the SimpleInvoice data model, plus the reasoning behind each design
decision.

- **Engine:** PostgreSQL 17
- **ORM:** TypeORM (entities are the single source of truth for the schema)
- **Schema management:** `synchronize` derives the schema from entities in
  non-production environments; disabled in production (see
  [ADR: Schema Synchronization](#adr-schema-synchronization)).

---

## Entity-Relationship Overview

```
users (1) ────────< (N) invoices          created_by  →  users.id (logical FK)
invoices (1) ─────< (N) invoice_items      invoice_items.invoice_id → invoices.invoice_id (ON DELETE CASCADE)
```

A customer is **not** a separate table — customer fields are embedded directly on
`invoices` (see [ADR: Embedded Customer](#adr-embedded-customer)).

---

## Table: `users`

Authentication principals. One default reviewer account is seeded.

| Column          | Type           | Nullable | Notes                              |
| --------------- | -------------- | -------- | ---------------------------------- |
| `id`            | `uuid`         | no       | Primary key, `uuid_generate_v4()`  |
| `email`         | `varchar(320)` | no       | **Unique index**, login identifier |
| `password_hash` | `varchar`      | no       | bcrypt hash, never the plain value |
| `name`          | `varchar(120)` | yes      | Display name                       |
| `created_at`    | `timestamp`    | no       | `now()`                            |

**Indexes**

- `PRIMARY KEY (id)`
- `UNIQUE (email)` — prevents duplicate accounts and backs login lookups.

---

## Table: `invoices`

The core aggregate. Money columns are `numeric(14,2)` and all totals are computed
server-side (see [Business Logic](#related-docs)).

| Column                   | Type            | Nullable | Notes                                            |
| ------------------------ | --------------- | -------- | ------------------------------------------------ |
| `invoice_id`             | `uuid`          | no       | Primary key, `uuid_generate_v4()`                |
| `invoice_number`         | `varchar(64)`   | no       | **Unique index** — user-provided, unique         |
| `invoice_reference`      | `varchar(64)`   | yes      | Optional external reference                      |
| `invoice_date`           | `date`          | no       | **Indexed** (sort/filter)                        |
| `due_date`               | `date`          | no       | **Indexed** (sort/filter); must be ≥ invoiceDate |
| `currency`               | `varchar(3)`    | no       | ISO 4217, e.g. `AUD`                             |
| `currency_symbol`        | `varchar(8)`    | yes      | Display symbol, e.g. `AU$`                       |
| `description`            | `varchar(500)`  | yes      | Optional                                         |
| `status`                 | `enum`          | no       | `Draft` \| `Pending` \| `Paid`, default `Draft`  |
| `invoice_sub_total`      | `numeric(14,2)` | no       | `quantity × rate`                                |
| `total_tax`              | `numeric(14,2)` | no       | Computed server-side                             |
| `total_discount`         | `numeric(14,2)` | no       | Computed server-side                             |
| `total_amount`           | `numeric(14,2)` | no       | **Indexed** (sort); final payable amount         |
| `total_paid`             | `numeric(14,2)` | no       | Default `0`                                      |
| `balance_amount`         | `numeric(14,2)` | no       | `total_amount − total_paid`                      |
| `customer_fullname`      | `varchar(160)`  | no       | Embedded customer                                |
| `customer_email`         | `varchar(320)`  | no       | Embedded customer                                |
| `customer_mobile_number` | `varchar(32)`   | yes      | Embedded customer                                |
| `customer_address`       | `varchar(500)`  | yes      | Embedded customer                                |
| `created_at`             | `timestamp`     | no       | `now()`                                          |
| `created_by`             | `uuid`          | no       | The authoring user's `users.id`                  |

**Indexes**

- `PRIMARY KEY (invoice_id)`
- `UNIQUE (invoice_number)` — enforces invoice-number uniqueness at the database
  level, not just in application code.
- `INDEX (status)` — supports status filtering on the list screen.
- `INDEX (invoice_date)` — supports date sorting/filtering.
- `INDEX (due_date)` — supports due-date sorting and Overdue evaluation.
- `INDEX (total_amount)` — supports amount sorting.

> **Persisted status vs. derived status.** The database only ever stores `Draft`,
> `Pending`, or `Paid`. `Overdue` is a _derived_ value computed at read time and is
> never written to the database.

---

## Table: `invoice_items`

Line items, modelled as a one-to-many child of `invoices`.

| Column       | Type            | Nullable | Notes                             |
| ------------ | --------------- | -------- | --------------------------------- |
| `id`         | `uuid`          | no       | Primary key, `uuid_generate_v4()` |
| `name`       | `varchar(200)`  | no       | Item name                         |
| `quantity`   | `int`           | no       | Positive integer                  |
| `rate`       | `numeric(14,2)` | no       | Positive number                   |
| `invoice_id` | `uuid`          | yes      | FK → `invoices.invoice_id`        |

**Indexes & constraints**

- `PRIMARY KEY (id)`
- `FOREIGN KEY (invoice_id) → invoices(invoice_id) ON DELETE CASCADE` — deleting an
  invoice removes its items.

The assessment requires exactly one line item per invoice; that rule is enforced in
the service layer, while the schema is intentionally 1:N to allow multiple items in
future without a migration (see [ADR: One-to-many line items](#adr-one-to-many-line-items)).

---

## Decisions (ADRs)

### ADR: Embedded Customer

**Decision.** Store customer fields as columns on `invoices` rather than a separate
`customers` table.

**Why.** The specification explicitly permits either approach. Each invoice captures
the customer as it was at issue time; there is no requirement to manage customers as
independent, reusable entities, deduplicate them, or edit them across invoices.
Embedding keeps reads single-row (no join for the list or detail screens) and matches
the KISS principle. If customer management becomes a requirement, the embedded columns
can be extracted into a `customers` table later.

### ADR: One-to-many line items

**Decision.** Model line items in a separate `invoice_items` table (1:N) even though
the assessment requires exactly one item per invoice.

**Why.** The specification says the data model _may_ be designed to support multiple
items in future. A separate table makes that future free (no schema migration), while
the single-item rule is cheaply enforced in the service layer today. The alternative —
embedding a single item on the invoice — would require a breaking migration later.

### ADR: Money as `numeric(14,2)`

**Decision.** Store all monetary values as `numeric(14,2)` and convert them to
JavaScript `number` on read via a value transformer.

**Why.** `numeric`/`decimal` avoids binary floating-point rounding errors that would
be unacceptable for currency. `14,2` supports amounts up to 999,999,999,999.99. The
transformer keeps the API contract clean (numbers in JSON, not strings) while all
arithmetic remains server-side.

### ADR: Status enum excludes Overdue

**Decision.** The persisted `status` enum contains only `Draft`, `Pending`, and
`Paid`. `Overdue` exists only as a derived display value.

**Why.** Overdue depends on the current date relative to `due_date`; persisting it
would make the value stale the moment the clock advances and would require a
background job to keep correct. Deriving it at read time is always correct and
stateless, exactly as the specification requires.

### ADR: Schema Synchronization

**Decision.** Use TypeORM `synchronize: true` outside production and `false` in
production.

**Why.** For an assessment, `synchronize` gives reviewers a zero-migration,
single-command startup — the schema always matches the entities. In production,
automatic schema alteration is dangerous (it can drop or rewrite columns), so it is
disabled there; a real deployment would use explicit migrations.

---

## Related docs

- Business logic (totals, Overdue derivation, validation rules) — _planned_
- API reference (endpoints, query params, response shapes) — _planned_
- Configuration & environment variables — _planned_

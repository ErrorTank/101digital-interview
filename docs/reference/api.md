# API Reference

Base URL: `http://localhost:3000`. Interactive documentation (Swagger UI) is available
at **`/api/docs`** while the backend is running.

All `/invoices` endpoints require a `Bearer` JWT (see
[Authentication](../explanation/authentication.md)).

---

## Response conventions

**Paginated list** responses use this envelope:

```json
{
  "data": [ ... ],
  "paging": { "page": 1, "pageSize": 10, "total": 100 }
}
```

**Errors** use a single consistent shape (produced by the global exception filter):

```json
{ "statusCode": 404, "message": "Invoice not found", "error": "Not Found" }
```

Validation errors return `message` as an array of field-level messages:

```json
{
  "statusCode": 400,
  "message": ["dueDate must be on or after invoiceDate"],
  "error": "Bad Request"
}
```

---

## Auth

### `POST /auth/login`

Public. Exchanges credentials for a token.

Request:

```json
{ "email": "reviewer@101digital.io", "password": "Password123!" }
```

Response `200`:

```json
{
  "accessToken": "<jwt>",
  "expiresIn": 3600,
  "user": {
    "id": "<uuid>",
    "email": "reviewer@101digital.io",
    "name": "Reviewer"
  }
}
```

`401` on invalid credentials.

### `GET /auth/me`

Guarded. Returns the current user `{ id, email, name }`.

---

## Invoices

### `GET /invoices`

Guarded. Returns a paginated, filterable, sortable list.

| Query param | Type   | Default       | Description                                                    |
| ----------- | ------ | ------------- | -------------------------------------------------------------- |
| `keyword`   | string | —             | Partial, case-insensitive match on invoice number or customer  |
| `status`    | enum   | —             | `Draft` \| `Pending` \| `Paid` \| `Overdue`                    |
| `fromDate`  | string | —             | Invoices with `invoiceDate` on/after this date (`YYYY-MM-DD`)  |
| `toDate`    | string | —             | Invoices with `invoiceDate` on/before this date (`YYYY-MM-DD`) |
| `sortBy`    | enum   | `invoiceDate` | `invoiceDate` \| `dueDate` \| `totalAmount`                    |
| `sortOrder` | enum   | `desc`        | `asc` \| `desc`                                                |
| `page`      | int    | `1`           | 1-based page number                                            |
| `pageSize`  | int    | `10`          | 1–100                                                          |

Each item is the full invoice with a **derived** `status` (`Overdue` when applicable).

### `GET /invoices/:id`

Guarded. Returns a single invoice, or `404` with `"Invoice not found"`.

### `POST /invoices`

Guarded. Creates an invoice. The server calculates all totals; the client never sends
them. New invoices are always `Draft`.

Request:

```json
{
  "invoiceNumber": "IV1780488206995",
  "invoiceReference": "#5721662",
  "invoiceDate": "2026-06-03",
  "dueDate": "2026-07-03",
  "currency": "AUD",
  "currencySymbol": "AU$",
  "description": "Invoice issued to Kanglee",
  "customer": {
    "fullname": "Paul",
    "email": "paul@101digital.io",
    "mobileNumber": "947717364111",
    "address": "Singapore"
  },
  "item": { "name": "Honda RC150", "quantity": 2, "rate": 1000 },
  "taxPercent": 10,
  "discount": 20
}
```

Responses:

- `201` — the created invoice (with server-computed totals).
- `400` — validation failure (for example, `dueDate` before `invoiceDate`).
- `409` — the invoice number already exists.

See [Business Logic](../explanation/business-logic.md) for the calculation and
validation rules, and [Database Design](database.md) for field definitions.

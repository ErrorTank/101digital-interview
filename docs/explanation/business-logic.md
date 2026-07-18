# Business Logic

All monetary and status logic lives on the server. The client never calculates
totals and never persists `Overdue`. The core rules are implemented as **pure
functions** in `invoices/domain/`, which keeps them trivial to test in isolation.

---

## Total calculation

Given the single line item plus tax and discount, the server computes:

```
invoiceSubTotal = quantity × rate
totalTax        = invoiceSubTotal × (taxPercent / 100)
totalDiscount   = discount
totalAmount     = invoiceSubTotal + totalTax − totalDiscount
balanceAmount   = totalAmount − totalPaid
```

- `taxPercent` defaults to `10`, `discount` defaults to `0`.
- On creation `totalPaid` is `0`, so `balanceAmount` equals `totalAmount`.
- Every result is rounded to two decimal places to avoid floating-point drift.

Implemented in `domain/invoice-calculations.ts` (`calculateTotals`).

## Overdue derivation

`Overdue` is **never stored**. It is computed each time an invoice is read:

```
if status != "Paid" AND dueDate < today  →  "Overdue"
otherwise                                 →  the persisted status
```

Implemented in `domain/invoice-status.ts` (`deriveDisplayStatus`). The database only
ever holds `Draft`, `Pending`, or `Paid`.

Because Overdue is derived, **filtering** by status stays consistent with what the
user sees:

- Filter `Overdue` → `status != Paid AND dueDate < today`.
- Filter `Draft`/`Pending` → that persisted status **and** `dueDate >= today` (so a
  past-due Pending invoice appears under `Overdue`, not `Pending`).
- Filter `Paid` → the persisted `Paid` status.

## Validation rules

Enforced server-side via `class-validator` DTOs (`ValidationPipe`):

| Field               | Rule                                       |
| ------------------- | ------------------------------------------ |
| `customer.fullname` | required, non-empty                        |
| `customer.email`    | required, valid email                      |
| `invoiceNumber`     | required, unique (also enforced by the DB) |
| `invoiceDate`       | required, valid ISO date                   |
| `dueDate`           | required, **on or after** `invoiceDate`    |
| `currency`          | required                                   |
| `item.name`         | required                                   |
| `item.quantity`     | required, positive integer                 |
| `item.rate`         | required, positive number                  |
| `taxPercent`        | optional, non-negative, defaults to `10`   |
| `discount`          | optional, non-negative, defaults to `0`    |

The `dueDate >= invoiceDate` rule uses a small reusable custom validator
(`IsOnOrAfter`).

## Invoice number uniqueness

Uniqueness is enforced at **two** layers:

1. The service checks for an existing invoice number before insert (fast, friendly
   `409`).
2. A **unique index** on the database column guarantees correctness even under a race
   between two concurrent creates — a unique-violation is caught and surfaced as the
   same `409`.

## Creation status

New invoices are always created as `Draft`, regardless of any client input, as
required.

## Where this is tested

- **Unit tests** cover `calculateTotals` and `deriveDisplayStatus` directly.
- **API tests** cover the create→list flow, duplicate-number `409`, the
  `dueDate`/`invoiceDate` rule, case-insensitive search, and Overdue derivation
  end-to-end. See [Testing Strategy](testing.md).

# Authentication

SimpleInvoice uses stateless **JWT** authentication. A user exchanges credentials for
a signed access token, then presents that token as a `Bearer` header on every
protected request.

---

## Flow

```
POST /auth/login  { email, password }
        │
        ▼
  AuthService.login
        │  1. look up user by email
        │  2. bcrypt.compare(password, passwordHash)
        │  3. sign JWT { sub: userId, email } with configurable expiry
        ▼
  { accessToken, expiresIn, user }
        │
        ▼
Client stores the token and sends it on protected requests:
  Authorization: Bearer <accessToken>
        │
        ▼
  JwtAuthGuard → JwtStrategy.validate
        │  verifies signature + expiry, re-loads the user
        ▼
  request.user = { id, email, name }
```

## Endpoints

| Method | Path          | Guard          | Purpose                                 |
| ------ | ------------- | -------------- | --------------------------------------- |
| `POST` | `/auth/login` | none (public)  | Exchange email/password for a JWT       |
| `GET`  | `/auth/me`    | `JwtAuthGuard` | Return the currently authenticated user |

## Token

- **Algorithm:** HS256, signed with `JWT_SECRET`.
- **Payload:** `{ sub: <userId>, email }`.
- **Expiry:** `JWT_EXPIRES_IN` seconds, **default `3600`** when unset — as required by
  the specification.
- Expiry is enforced by the strategy (`ignoreExpiration: false`).

## Password storage

Passwords are stored only as **bcrypt** hashes (cost factor 10). The plain password
is never persisted or logged. Login compares with `bcrypt.compare`.

## Protecting routes

Routes are guarded declaratively with `@UseGuards(JwtAuthGuard)`. The invoice
endpoints (built in a later step) all sit behind this guard, satisfying the
requirement that every `/invoices` endpoint is JWT-protected. Unauthenticated
requests receive `401 Unauthorized` in the standard error shape.

The authenticated user is injected into handlers with the `@CurrentUser()` param
decorator, keeping controllers free of request-object plumbing.

## Related docs

- [Configuration](../reference/configuration.md) — `JWT_SECRET`, `JWT_EXPIRES_IN`
- [Database Design](../reference/database.md) — the `users` table

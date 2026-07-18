# Development & Tooling

The repository is a **pnpm workspace** monorepo. Every common task is a single
command run from the repository root — you never need to `cd` into a workspace.

## Prerequisites

- **Node.js** ≥ 22
- **pnpm** (via `corepack enable`, or install globally)
- **Docker** (for the database and for the API test suite)

## Install

```bash
pnpm install
```

This installs both workspaces and sets up the Git pre-commit hook automatically.

## Everyday commands (run from the root)

| Command                       | What it does                                                       |
| ----------------------------- | ------------------------------------------------------------------ |
| `pnpm dev`                    | Runs backend and frontend together (colour-coded output)           |
| `pnpm dev:backend`            | Backend only, in watch mode                                        |
| `pnpm dev:frontend`           | Frontend only, Vite dev server                                     |
| `pnpm db:up`                  | Start the PostgreSQL container (for local dev without full Docker) |
| `pnpm db:down`                | Stop the database container                                        |
| `pnpm seed`                   | Seed the database (default user + sample invoices)                 |
| `pnpm build`                  | Production build of both workspaces                                |
| `pnpm test`                   | Backend unit tests                                                 |
| `pnpm test:e2e`               | Backend API tests (spins up a throwaway PostgreSQL container)      |
| `pnpm --filter frontend test` | Frontend user-behaviour tests (Vitest + RTL)                       |
| `pnpm lint`                   | Lint both workspaces (no changes)                                  |
| `pnpm lint:fix`               | Lint and auto-fix both workspaces                                  |
| `pnpm format`                 | Format the whole repo with Prettier                                |
| `pnpm format:check`           | Verify formatting without writing                                  |

## Code quality

- **ESLint** (flat config) + **Prettier** are used consistently in both the backend
  and the frontend, sharing a single root Prettier configuration.
- A **Husky** pre-commit hook runs **lint-staged**, which formats and lint-fixes only
  the staged files. Commits are fast and the tree stays clean without relying on
  everyone remembering to run the tools.

## Why pnpm

pnpm was chosen over npm for its first-class workspace support, faster and
disk-efficient installs, and strict dependency resolution (a workspace can only
import packages it actually declares — no accidental "phantom" dependencies). The
pinned version lives in the root `package.json` `packageManager` field so everyone
uses the same one.

## Related docs

- [Testing Strategy](testing.md) — how the tests are structured
- [Configuration](configuration.md) — environment variables

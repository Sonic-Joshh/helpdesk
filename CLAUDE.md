# Helpdesk — AI-powered Ticket Management System

AI helpdesk: receives support emails, classifies them, and either auto-resolves via a knowledge base or escalates to a human agent. Bun monorepo — React SPA (`client/`) + Express API (`server/`). Product spec & roadmap: `project-scope.md`.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Runtime | Bun |
| Backend | Express v5 + TypeScript |
| Frontend | React 19 + React Router v7 (`react-router`) + Tailwind v4 + shadcn/ui |
| Build | Vite v7 |
| Database | PostgreSQL (pgvector) + Prisma v6 |
| AI | Claude API (Anthropic) |
| Email | SendGrid (inbound webhook + outbound) |
| Auth | Better Auth (email/password, bearer tokens) |
| Deploy | Railway + Docker |

## Commands

```bash
docker compose up -d                 # start the database (one-time setup, then: bun db:migrate && bun db:seed)
bun dev:server / bun dev:client      # dev — :3000 (bun --watch) / :5173 (Vite HMR)
bun db:migrate                       # prisma migrate dev
bun db:generate                      # regen Prisma client — REQUIRED after any schema change
bun db:seed                          # seed admin from ADMIN_SEED_* env
bun db:studio                        # Prisma Studio
bun build:server / bun build:client  # builds
```

Env lives in `server/.env` (copy from `server/.env.example`). Non-obvious: `CLIENT_URL` (comma-separated) drives both CORS and Better Auth `trustedOrigins` — the app throws if it's unset.

## Layout notes (non-obvious only)

- **Prisma client output is custom**: `server/src/generated/prisma/` (not `node_modules`). Import from there. Run `bun db:generate` after schema changes.
- Server entry `server/src/index.ts` mounts the Better Auth handler, then `apiRouter`. Auth config in `server/src/lib/auth.ts`; shared Prisma client in `server/src/lib/prisma.ts`.
- Client routes in `App.tsx`: `/login`, `/` (protected), `/users` (admin-only), `* → /`. Pages in `client/src/pages/`, shadcn in `client/src/components/ui/`.
- `@/` alias → `client/src` (set in both `tsconfig` paths and `vite.config.ts`).

## Auth (Better Auth)

- `auth.ts`: `prismaAdapter`, `emailAndPassword` with `disableSignUp: true`, `bearer()` plugin, custom `role` field (defaults `AGENT`, not user-settable).
- Handler mounted as `app.all('/api/auth/*splat', toNodeHandler(auth))` **before** `express.json()`.
- No cookies. Client (`auth-client.ts`) stores the `set-auth-token` response header in `localStorage`, sends it as `Authorization: Bearer <token>`.
- **Role gating is server-side on `apiRouter`** (`server/src/routes/index.ts`): `requireAuth` by default, `requireAdmin` for admin-only routes. **Always register new domain endpoints on `apiRouter`** — never hang privileged routes directly off `app`. Client gating (`ProtectedRoute requireAdmin`, NavBar links) is cosmetic only.
- Sign-up is disabled, so seed the admin. To add a user ad hoc: temporarily flip `disableSignUp: false`, POST `/api/auth/sign-up/email` (role always defaults `AGENT`), flip back.

## Frontend / UI

- **shadcn/ui** — radix-nova preset; unified `radix-ui` package (`Slot.Root`). `form.tsx` is hand-written (CLI no-ops it under this preset).
- **Theme** — Apple-Blue, primary `oklch(0.60 0.22 257)`. All tokens + dark mode in `index.css` (`@theme inline` + `:root`/`.dark`). Tailwind v4 = CSS-only config, no `tailwind.config.js`.
- **Forms** — React Hook Form + Zod (`zodResolver`, `z.email()`). Server errors → `root`; errors drive `aria-invalid`.

## API Conventions

- Routes prefixed `/api/`; auth under `/api/auth/*`. Bearer-token auth. Errors: `{ error: string }` + status. Vite proxies `/api/*` → `:3000` in dev.

## Database Schema (current)

```
# Better Auth: User, Session, Account (password hash here), Verification
User    id, name, email, emailVerified, image, role (ADMIN|AGENT), timestamps
# Domain
Ticket  id, subject, fromEmail, fromName, status (OPEN|RESOLVED|CLOSED),
        category (GENERAL|TECHNICAL|REFUND), priority (LOW|MEDIUM|HIGH),
        threadId, assignedToId, summary
Message id, ticketId, from, body, source (CUSTOMER|AI|AGENT), sentAt
```

- Priority derives from category: GENERAL→LOW · TECHNICAL→MEDIUM · REFUND→HIGH.
- Knowledge base / embeddings (pgvector) **not yet in schema** — planned.

## Testing

- **Unit/integration** — `bun:test` (e.g. `server/src/routes/index.test.ts`). `index.ts` only auto-listens under `import.meta.main`, so tests import `app` and bind an ephemeral port.
- **E2E** — Playwright at repo root (`playwright.config.ts`); specs in `e2e/`. Isolated test DB: a separate **`helpdesk_test`** database on the same Postgres server as dev (:5432) — never touches the dev `helpdesk` DB. Test env in `server/.env.test` (gitignored; copy from `.env.test.example`). `e2e/global-setup.ts` creates (`server/scripts/test-db.ts`), migrates, and seeds the test DB before the API (:3000) and Vite (:5173) `webServer`s start. Run: `bun db:test:up` (create) then `bun test:e2e` (also `:ui`, `:report`; `db:test:down` drops it).
  - Prisma's `prisma.config.ts` does `import "dotenv/config"` (loads `server/.env`), so DB-targeted commands must set `DATABASE_URL` **in the environment** (dotenv won't override an already-set var) — `bun --env-file=.env.test x prisma …` does NOT work (the flag isn't passed to the `x` subcommand). `global-setup.ts` does this correctly via `execSync` env; it also avoids `import.meta.url` (uses `process.cwd()`), since `import.meta` forces Playwright's loader to ESM and breaks config loading.

## Docs

Use **Context7 MCP** for current library docs before writing code — don't rely on training data. IDs: Bun `/oven-sh/bun` · Express `/expressjs/express` · Prisma `/prisma/web` · Vite `/vitejs/vite` · React / React Router / Tailwind / Anthropic / SendGrid / Better Auth / shadcn → `resolve-library-id`.

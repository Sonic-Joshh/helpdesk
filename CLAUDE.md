# Helpdesk — AI-powered Ticket Management System

## Project Overview

An AI-powered helpdesk that receives support emails, classifies them, and either auto-resolves them via a knowledge base or escalates to a human agent. Bun monorepo: React SPA frontend + Express API backend.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Runtime | Bun |
| Backend | Express v5 + TypeScript |
| Frontend | React 19 + React Router v7 (`react-router`) + Tailwind CSS v4 + shadcn/ui |
| Build tool | Vite v7 |
| Database | PostgreSQL (pgvector image) |
| ORM | Prisma v6 |
| AI | Claude API (Anthropic) |
| Email | SendGrid (inbound webhook + outbound) |
| Auth | Better Auth (email/password, bearer tokens) |
| Deployment | Railway + Docker |

## Repository Structure

```
helpdesk/
├── package.json              # Bun workspace root (dev/db/build scripts)
├── docker-compose.yml        # PostgreSQL (pgvector/pgvector:pg16)
├── client/                   # React SPA
│   ├── src/
│   │   ├── App.tsx           # Routes: /login, / (protected), /users (admin-only), * → /
│   │   ├── main.tsx          # BrowserRouter + <Toaster/> + Inter font import
│   │   ├── index.css         # Tailwind v4 + shadcn + Apple-Blue theme
│   │   ├── lib/
│   │   │   ├── auth-client.ts # Better Auth React client (bearer token)
│   │   │   └── utils.ts      # cn() helper
│   │   ├── components/
│   │   │   ├── ui/           # shadcn components
│   │   │   ├── NavBar.tsx     # brand→/, admin-only Users link
│   │   │   └── ProtectedRoute.tsx # auth gate; `requireAdmin` prop for admin-only routes
│   │   └── pages/            # Login.tsx, Dashboard.tsx, Users.tsx (admin-only)
│   ├── components.json       # shadcn config (radix-nova preset)
│   ├── vite.config.ts        # React + Tailwind plugins; @/ alias; /api proxy → :3000
│   └── tsconfig*.json        # paths: @/* → ./src/*
└── server/                   # Express API
    ├── src/
    │   ├── index.ts          # Express entry; mounts Better Auth handler
    │   ├── lib/auth.ts       # Better Auth config
    │   └── generated/prisma/ # Generated Prisma client (custom output)
    ├── prisma/
    │   ├── schema.prisma
    │   └── seed.ts           # Seeds initial admin user
    └── .env.example
```

## Development Setup

```bash
docker compose up -d                 # 1. start the database
cp server/.env.example server/.env   # 2. fill BETTER_AUTH_SECRET, ADMIN_SEED_EMAIL, ADMIN_SEED_PASSWORD
bun db:migrate && bun db:seed        # 3. migrate + seed admin
bun dev:server                       # 4a. http://localhost:3000  (bun --watch)
bun dev:client                       # 4b. http://localhost:5173  (Vite HMR)
```

## Key Commands

```bash
bun dev:server / bun dev:client      # dev
bun db:migrate                       # prisma migrate dev
bun db:generate                      # regen Prisma client (after any schema change)
bun db:seed                          # seed admin user
bun db:studio                        # Prisma Studio
bun build:server / bun build:client  # builds
```

## Environment Variables

`server/.env` (copy from `server/.env.example`):

```
DATABASE_URL=postgresql://helpdesk:helpdesk@localhost:5432/helpdesk
PORT=3000
CLIENT_URL=http://localhost:5173        # drives CORS + Better Auth trustedOrigins (comma-separated)
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
ANTHROPIC_API_KEY=
SENDGRID_API_KEY=
SENDGRID_FROM_EMAIL=
SENDGRID_WEBHOOK_SECRET=
ADMIN_SEED_EMAIL=
ADMIN_SEED_PASSWORD=
```

## Auth (Better Auth)

- Server (`server/src/lib/auth.ts`): `prismaAdapter`, `emailAndPassword` with `disableSignUp: true`, `bearer()` plugin, custom `role` additional field (defaults `AGENT`, not user-settable). `trustedOrigins` is built from `CLIENT_URL` — no hardcoded URLs (throws if unset).
- Handler is mounted in `index.ts` as `app.all('/api/auth/*splat', toNodeHandler(auth))` **before** `express.json()`.
- No cookies. Client (`auth-client.ts`) captures the `set-auth-token` response header into `localStorage` and sends it as `Authorization: Bearer <token>`. `inferAdditionalFields` mirrors `role` for typing.
- Role gating is **client-side only** so far (`ProtectedRoute requireAdmin` + conditional NavBar links); admin-only API endpoints must re-check `role` server-side when built.
- New users: sign-up is disabled, so seed the admin, or temporarily flip `disableSignUp: false` to create a user via `/api/auth/sign-up/email` (role always defaults to `AGENT`), then flip it back.

## Frontend / UI

- **shadcn/ui** — radix-nova preset, components in `client/src/components/ui/`. Uses the unified `radix-ui` package (`Slot.Root` convention). `form.tsx` was hand-written (CLI no-ops it under this preset).
- **`@/` alias** → `./src` (set in both `tsconfig` paths and `vite.config.ts` resolve.alias).
- **Theme** — Apple-Blue, primary `oklch(0.60 0.22 257)` (≈ #007AFF). All tokens + dark mode live in `index.css` (`@theme inline` + `:root`/`.dark`). No `tailwind.config.js` (Tailwind v4).
- **Font** — Inter Variable, self-hosted via `@fontsource-variable/inter/opsz.css` (imported in `main.tsx`); falls back to the `-apple-system`/SF Pro stack.
- **Forms** — React Hook Form + Zod (`zodResolver`, `z.email()`). Server errors set on `root`; field/root errors drive `aria-invalid`.

## API Conventions

- Routes prefixed `/api/`; auth routes under `/api/auth/*`.
- Auth via `Authorization: Bearer <token>`.
- Errors: `{ error: string }` with appropriate status.
- Vite proxies `/api/*` → `:3000` (no CORS issues in dev).

## Database Schema (summary)

```
# Better Auth
User          id, name, email, emailVerified, image, role (ADMIN|AGENT), createdAt, updatedAt
Session       id, userId, token, expiresAt, ipAddress, userAgent
Account       id, userId, providerId, accountId, password, ...tokens   # password hash lives here
Verification  id, identifier, value, expiresAt

# Domain
Ticket        id, subject, fromEmail, fromName, status (OPEN|RESOLVED|CLOSED),
              category (GENERAL|TECHNICAL|REFUND), priority (LOW|MEDIUM|HIGH),
              threadId, assignedToId, summary
Message       id, ticketId, from, body, source (CUSTOMER|AI|AGENT), sentAt
```

- Domain rule: priority derives from category — GENERAL→LOW · TECHNICAL→MEDIUM · REFUND→HIGH.
- Knowledge base / embeddings (pgvector) are **not yet in the schema** — planned, not built.

## Important Notes

- **Prisma client output** is custom: `server/src/generated/prisma/` (not `node_modules`). Import from there. Run `bun db:generate` after any schema change.
- **Tailwind v4** — config is CSS-only (`@import "tailwindcss"`, `@theme`); no JS config file.
- **Bun PATH** — installed at `~/.bun/bin`. If `bun` is missing: `export PATH="$HOME/.bun/bin:$PATH"`.
- **Prisma seed tsconfig** (`server/prisma/tsconfig.json`) is IDE-only; the seed runs directly under Bun.

## Documentation

Always use **Context7 MCP** to fetch current docs before writing code against any library here — don't rely on training data.

Library IDs: Bun `/oven-sh/bun` · Express `/expressjs/express` · Prisma `/prisma/web` · Vite `/vitejs/vite` · React / React Router / Tailwind CSS / Anthropic / SendGrid / Better Auth / shadcn → `resolve-library-id`.

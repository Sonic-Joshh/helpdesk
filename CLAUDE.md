# Helpdesk — AI-powered Ticket Management System

## Project Overview

An AI-powered helpdesk that receives support emails, classifies them, and either auto-resolves them using a knowledge base or escalates to a human agent. Built as a Bun monorepo with a React SPA frontend and an Express API backend.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Runtime | Bun |
| Backend | Express v5 + TypeScript |
| Frontend | React 19 + React Router v7 + Tailwind CSS v4 |
| Build tool | Vite v7 |
| Database | PostgreSQL + pgvector |
| ORM | Prisma v6 |
| AI | Claude API (Anthropic) |
| Email | SendGrid (inbound webhook + outbound) |
| Auth | Database sessions (bcrypt + custom session table) |
| Deployment | Railway + Docker |

## Repository Structure

```
helpdesk/
├── package.json          # Bun workspace root
├── bun.lock
├── docker-compose.yml    # PostgreSQL (pgvector/pgvector:pg16)
├── client/               # React SPA
│   ├── src/
│   │   ├── App.tsx       # Route definitions
│   │   ├── main.tsx      # Entry point with BrowserRouter
│   │   ├── index.css     # @import "tailwindcss" (Tailwind v4)
│   │   └── vite-env.d.ts # Vite client types (CSS imports etc.)
│   ├── vite.config.ts    # React + Tailwind plugins; /api proxy → :3000
│   └── tsconfig*.json
└── server/               # Express API
    ├── src/
    │   └── index.ts      # Express app entry point
    ├── prisma/
    │   ├── schema.prisma # All models + enums
    │   ├── seed.ts       # Creates initial admin user
    │   └── tsconfig.json # Separate tsconfig for prisma scripts (IDE only)
    ├── tsconfig.json     # module: Node16, moduleResolution: Node16
    └── .env.example
```

## Development Setup

```bash
# 1. Start the database
docker compose up -d

# 2. Create server env file
cp server/.env.example server/.env
# Fill in: SESSION_SECRET, ADMIN_SEED_EMAIL, ADMIN_SEED_PASSWORD

# 3. Run migrations and seed admin
bun db:migrate
bun db:seed

# 4. Start both servers (two terminals)
bun dev:server   # http://localhost:3000
bun dev:client   # http://localhost:5173
```

## Key Commands

```bash
# Dev
bun dev:server        # Express with hot-reload (bun --watch)
bun dev:client        # Vite HMR

# Database
bun db:migrate        # Run prisma migrate dev
bun db:generate       # Regenerate Prisma client after schema changes
bun db:seed           # Seed initial admin user
bun db:studio         # Open Prisma Studio

# Build
bun build:server      # tsc → dist/
bun build:client      # vite build → client/dist/
```

## Environment Variables

All server env vars live in `server/.env` (copy from `server/.env.example`):

```
DATABASE_URL=postgresql://helpdesk:helpdesk@localhost:5432/helpdesk
PORT=3000
CLIENT_URL=http://localhost:5173
SESSION_SECRET=
ANTHROPIC_API_KEY=
SENDGRID_API_KEY=
SENDGRID_FROM_EMAIL=
SENDGRID_WEBHOOK_SECRET=
ADMIN_SEED_EMAIL=
ADMIN_SEED_PASSWORD=
```

## API Conventions

- All API routes are prefixed `/api/`
- Auth via session token in `Authorization: Bearer <token>` header
- Errors return `{ error: string }` with appropriate HTTP status codes
- The Vite dev server proxies `/api/*` to `http://localhost:3000` — no CORS issues in development

## Database Schema (summary)

```
User            id, email, name, password, role (ADMIN|AGENT)
Session         id, userId, token, expiresAt
Ticket          id, subject, fromEmail, status, category, priority, threadId, assignedToId, summary
Message         id, ticketId, from, body, source (CUSTOMER|AI|AGENT)
Attachment      id, ticketId, filename, mimeType, sizeBytes, data
KnowledgeEntry  id, title, content, embedding (vector(1536))
```

Priority is always derived from category: GENERAL→LOW · TECHNICAL→MEDIUM · REFUND→HIGH

After any schema change, run `bun db:generate` to regenerate Prisma client types.

## Important Notes

- **Prisma seed tsconfig** (`server/prisma/tsconfig.json`) exists only for IDE type-checking. The seed is always run directly by Bun.
- **Tailwind v4** — no `tailwind.config.js` needed. Configuration is done via CSS with `@import "tailwindcss"` and theme customisation using `@theme`.
- **pgvector** — the docker-compose uses `pgvector/pgvector:pg16`. The schema uses `Unsupported("vector(1536)")` for the embedding field and requires the `postgresqlExtensions` preview feature in Prisma.
- **Bun PATH** — Bun is installed at `~/.bun/bin`. If `bun` is not found, run `export PATH="$HOME/.bun/bin:$PATH"`.

## Documentation

Always use **Context7 MCP** to fetch up-to-date documentation before writing code that uses any library or framework in this project. Do not rely on training data for library APIs — use Context7 instead.

Key library IDs for Context7:
- Bun: `/oven-sh/bun`
- Express: `/expressjs/express`
- Prisma: `/prisma/web`
- React: use `resolve-library-id` with "React"
- Vite: `/vitejs/vite`
- React Router: use `resolve-library-id` with "React Router"
- Tailwind CSS v4: use `resolve-library-id` with "Tailwind CSS"
- Claude API / Anthropic SDK: use `resolve-library-id` with "Anthropic"
- SendGrid: use `resolve-library-id` with "SendGrid"

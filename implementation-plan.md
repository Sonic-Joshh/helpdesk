# Implementation Plan — AI-powered Helpdesk

## Phases

1. Foundation
2. Authentication
3. User Management
4. Ticket CRUD
5. AI Features
6. Email Integration
7. Dashboard
8. Polish & Deployment

---

## Phase 1 — Foundation

**Goal:** Working monorepo skeleton with database connection, Docker, and a running server + client.

- Init monorepo with `client/` (Vite + React + React Router + Tailwind) and `server/` (Express + TypeScript)
- Prisma schema with all models (see schema below)
- Docker Compose: postgres + app containers
- Express middlewares: JSON body parser, CORS, global error handler
- Shared TypeScript types between client and server (`/shared` or inline in server and imported by client)

---

## Phase 2 — Authentication

**Goal:** Secure login/logout with database sessions. Admin seeded on first deploy.

- `POST /api/auth/login` — validates credentials, creates Session row, returns token
- `POST /api/auth/logout` — deletes session
- `GET /api/auth/me` — returns current user from session token
- Session middleware attaches user to every request
- Passwords hashed with bcrypt
- Seed script creates initial admin from env vars (`ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`)
- **Frontend:** login page, auth context, protected route wrapper (redirects to `/login` if unauthenticated)

---

## Phase 3 — User Management

**Goal:** Admin can create and manage agent accounts.

- `GET /api/users` — list all users (admin only)
- `POST /api/users` — create agent account (admin only)
- `PATCH /api/users/:id` — update name/email (admin only)
- `DELETE /api/users/:id` — remove agent (admin only)
- Role-based middleware: `requireAuth`, `requireAdmin`
- **Frontend:** `/admin/users` page — table of users, create agent form, delete action

---

## Phase 4 — Ticket CRUD

**Goal:** Full ticket lifecycle manageable by agents, without AI or email yet.

- `GET /api/tickets` — list tickets with query params: `status`, `category`, `priority`, `sort` (createdAt, priority)
- `GET /api/tickets/:id` — detail with messages and attachments
- `PATCH /api/tickets/:id` — update status or assignedToId
- `POST /api/tickets/:id/reply` — agent sends a manual reply (creates Message row, triggers SendGrid outbound in Phase 6)
- **Frontend:**
  - `/tickets` — ticket list with filter/sort controls
  - `/tickets/:id` — ticket detail: message thread, metadata panel, reply box

---

## Phase 5 — AI Features

**Goal:** Claude classifies, summarises, and suggests replies. Knowledge base powers auto-resolution.

**Claude API service** (`server/src/services/ai.ts`):
- `classifyEmail(body)` → `Category` (GENERAL | TECHNICAL | REFUND)
- `summarize(body)` → string
- `queryKnowledge(query)` → top-N `KnowledgeEntry` rows via pgvector similarity search
- `shouldAutoResolve(body, kbResults)` → `{ resolve: boolean; reply: string }`
- `suggestReply(ticketId)` → string draft for agent

**Knowledge base API** (admin only):
- `GET /api/knowledge` — list entries
- `POST /api/knowledge` — create entry, auto-embed content via Claude embeddings
- `PATCH /api/knowledge/:id` — update entry, re-embed
- `DELETE /api/knowledge/:id` — delete

**Frontend:**
- AI summary displayed on ticket detail page
- "Suggest Reply" button populates the reply box with AI draft
- `/admin/knowledge` — CRUD UI for knowledge base entries

---

## Phase 6 — Email Integration

**Goal:** Real emails in, real emails out. AI pipeline fires on every inbound email.

**Inbound (SendGrid Inbound Parse webhook):**
```
POST /api/webhooks/sendgrid
  └─ Parse multipart: subject, from, body, attachments
  └─ Create Ticket (OPEN) + Message (CUSTOMER) + Attachments (up to size limit)
  └─ classifyEmail → set Category + derive Priority
  └─ summarize → save to ticket.summary
  └─ queryKnowledge → fetch relevant KB entries
  └─ shouldAutoResolve?
       ├─ YES → send reply via SendGrid (same thread) → status: RESOLVED, Message (AI)
       └─ NO  → leave OPEN for agent queue
```

**Outbound (SendGrid Mail Send):**
- Agent replies and AI replies both call SendGrid API
- `threadId` stored on ticket and passed as `In-Reply-To` / `References` headers to maintain email thread continuity

---

## Phase 7 — Dashboard

**Goal:** At-a-glance view of ticket volume and AI performance.

- `GET /api/dashboard/stats` — returns:
  - Ticket counts by status (open, resolved, closed)
  - Ticket counts by category
  - Auto-resolve rate (AI-resolved / total)
- **Frontend:** `/dashboard` — stat cards for each metric

---

## Phase 8 — Polish & Deployment

**Goal:** Production-ready containerised deployment on Railway.

- Multi-stage `Dockerfile` for server (Node 20 alpine, build → run)
- Vite production build for client, served as Express static files from server
- `railway.toml` service configuration
- `.env.example` documenting all required environment variables
- Final end-to-end smoke test: inbound email webhook → AI classifies → auto-resolves or escalates → agent replies

---

## Database Schema

```
User         id, email, name, password, role (ADMIN|AGENT), createdAt
Session      id, userId, token, expiresAt, createdAt
Ticket       id, subject, fromEmail, fromName, status, category, priority, threadId, assignedToId, summary, createdAt, updatedAt
Message      id, ticketId, from, body, source (CUSTOMER|AI|AGENT), sentAt
Attachment   id, ticketId, filename, mimeType, sizeBytes, data (Bytes), createdAt
KnowledgeEntry  id, title, content, embedding (vector), createdAt, updatedAt
```

Priority is always derived from category at creation time:
- GENERAL → LOW
- TECHNICAL → MEDIUM
- REFUND → HIGH

---

## Environment Variables

```
DATABASE_URL=
ANTHROPIC_API_KEY=
SENDGRID_API_KEY=
SENDGRID_FROM_EMAIL=
SENDGRID_WEBHOOK_SECRET=
SESSION_SECRET=
ADMIN_SEED_EMAIL=
ADMIN_SEED_PASSWORD=
```

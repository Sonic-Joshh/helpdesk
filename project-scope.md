# Project Scope & Roadmap — AI-powered Helpdesk

> Product spec + phased roadmap. Architecture, schema, env, and commands live in `CLAUDE.md`.

## Problem & Solution

Support teams handle huge volumes of repetitive emails — slow and tedious for human agents. This app classifies each inbound email, decides whether it can resolve it from a knowledge base, and either replies in a human-friendly way (maintaining the email thread) or escalates to an agent.

## Domain Rules

**Statuses:** `OPEN` (received, unresolved) · `RESOLVED` (AI or agent responded) · `CLOSED` (confirmed done).

**Categories → Priority** (priority is always derived from category at creation):

| Category | Description | Priority |
|----------|-------------|----------|
| GENERAL | General enquiries / info requests | LOW |
| TECHNICAL | Product/service technical issues | MEDIUM |
| REFUND | Billing disputes, refund requests | HIGH |

**Roles:**
- **Admin** — one seeded on setup; manages agent accounts; full access to all tickets, settings, dashboard.
- **Agent** — created by an admin; views/manages/responds to assigned or escalated tickets.

**Email handling:** AI replies stay in the original email thread (`threadId` → `In-Reply-To`/`References`). Attachments up to a model-dependent size limit are fed to the AI for context.

## Roadmap

Phases 1–3 are **done** (foundation, Better Auth login/roles, user management). Remaining:

### Phase 4 — Ticket CRUD
- `GET /api/tickets` — list; query `status`, `category`, `priority`, `sort` (createdAt|priority)
- `GET /api/tickets/:id` — detail with messages (+ attachments)
- `PATCH /api/tickets/:id` — update status / assignedToId
- `POST /api/tickets/:id/reply` — agent manual reply (creates Message; triggers outbound in Phase 6)
- Frontend: `/tickets` (list + filter/sort), `/tickets/:id` (thread, metadata panel, reply box)

### Phase 5 — AI Features (`server/src/services/ai.ts`)
- `classifyEmail(body)` → Category · `summarize(body)` → string
- `queryKnowledge(query)` → top-N KB entries via pgvector similarity
- `shouldAutoResolve(body, kbResults)` → `{ resolve, reply }` · `suggestReply(ticketId)` → draft
- Knowledge base API (admin only): `GET/POST/PATCH/DELETE /api/knowledge` — auto-embed content on create/update
- Frontend: AI summary on ticket detail, "Suggest Reply" button, `/admin/knowledge` CRUD
- Requires adding `KnowledgeEntry` (title, content, embedding vector) to the schema

### Phase 6 — Email Integration (SendGrid)
- Inbound webhook `POST /api/webhooks/sendgrid`: parse multipart → create Ticket(OPEN) + Message(CUSTOMER) + attachments → `classifyEmail` (set category + priority) → `summarize` → `queryKnowledge` → `shouldAutoResolve`? yes: send reply, status RESOLVED, Message(AI) / no: leave OPEN for agent queue
- Outbound (Mail Send): agent + AI replies call SendGrid; `threadId` maintains thread continuity

### Phase 7 — Dashboard
- `GET /api/dashboard/stats` — counts by status, by category, auto-resolve rate
- Frontend: `/dashboard` stat cards

### Phase 8 — Polish & Deployment
- Multi-stage Dockerfile (build → run); Vite build served as static files; `railway.toml`
- End-to-end smoke test: inbound email → classify → auto-resolve or escalate → agent reply

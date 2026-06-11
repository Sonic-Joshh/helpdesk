---
name: authz-model
description: How auth/authz works in the helpdesk — Better Auth bearer tokens, role field, where server-side checks are (and aren't) enforced
metadata:
  type: project
---

Auth/authz architecture as of 2026-06-09 review.

**Auth stack**: Better Auth v1.6.x, email/password with `disableSignUp: true`, `bearer()` plugin (no cookies). Config in `server/src/lib/auth.ts`.

**Token flow**: client (`client/src/lib/auth-client.ts`) reads `set-auth-token` response header → stores in `localStorage` under `bearer_token` → sends as `Authorization: Bearer`. localStorage storage = XSS can exfiltrate session tokens.

**role field**: custom `additionalField` on User, `type:string`, `defaultValue: AGENT`, `input: false`. `input:false` is the correct guard against mass-assignment — role is NOT user-settable via sign-up/update. Enum in `server/src/types/roles.ts` (ADMIN|AGENT).

**Server-side enforcement**: `server/src/middleware/auth.ts` defines `requireAuth` and `requireAdmin` (both call `auth.api.getSession` + role check). As of review they are **DEAD CODE — never imported/mounted**. `server/src/index.ts` mounts ONLY the Better Auth handler + `/api/health`. No domain API routes exist yet (Users page is a static stub, no `/api/users`).

**Authz today is client-side ONLY**: `ProtectedRoute requireAdmin` + conditional NavBar links. Trivially bypassable. When domain endpoints are added they MUST use the `requireAuth`/`requireAdmin` middleware.

**Trust boundaries / entry points**: only `/api/auth/*` (Better Auth) and `/api/health` live. Planned: SendGrid inbound webhook (verify signature w/ SENDGRID_WEBHOOK_SECRET), ticket/user CRUD.

**Secrets**: `server/.env` (BETTER_AUTH_SECRET, ANTHROPIC_API_KEY, SENDGRID_*, ADMIN_SEED_*). `.env.example` is committed with placeholders (no real secrets). CORS origin driven by CLIENT_URL.

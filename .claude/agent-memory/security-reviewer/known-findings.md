---
name: known-findings
description: Security findings flagged in reviews and their status
metadata:
  type: project
---

From 2026-06-09 authn/authz review. See [[authz-model]].

- **Dead authz middleware**: `requireAuth`/`requireAdmin` in `server/src/middleware/auth.ts` exist but are unmounted. No server-side authz exists. Status: OPEN. Low live impact only because no privileged domain endpoints exist yet — becomes HIGH the moment one is added without the middleware.
- **Seed password hash mismatch**: `server/prisma/seed.ts` hashes with custom scrypt params (r=16, format `salt:hexkey`). Better Auth default scrypt uses r=8 (N=16384,p=1,keylen=64). Params differ → Better Auth `verifyPassword` will re-derive a different key → **seeded admin cannot log in**. Fix: seed via `auth.api.signUpEmail` (temporarily flip disableSignUp) or use Better Auth's own `hashPassword` from `@better-auth/utils/password`. Status: OPEN.
- **localStorage token storage**: XSS → token theft. Inherent to bearer-in-localStorage choice. Mitigate with strict CSP + input sanitization. Status: ACCEPTED tradeoff (no cookies by design).
- **CORS**: `index.ts` sets `credentials:true` but auth is bearer/no-cookie, so credentials flag is unnecessary (not exploitable). Origin falls back to hardcoded localhost if CLIENT_URL unset (auth.ts throws on unset, index.ts does not — inconsistent).
- **No rate limiting** on `/api/auth/sign-in/email` beyond Better Auth defaults — verify Better Auth's built-in rate limiter is enabled in prod (it is enabled by default but disabled in dev).
- **bcryptjs** dependency present in server/package.json but unused — dead dep, minor supply-chain surface.

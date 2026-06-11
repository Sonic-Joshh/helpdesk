import { Router } from 'express'
import { requireAuth, requireAdmin } from '../middleware/auth.js'
import { prisma } from '../lib/prisma.js'

/**
 * Authenticated API router.
 *
 * Default-deny: `requireAuth` runs for every route mounted here, so a new
 * route can never accidentally be exposed unauthenticated — it inherits the
 * session check by virtue of being registered on this router. Routes that
 * additionally require ADMIN must opt in with `requireAdmin`.
 *
 * Mounted at `/api` in `index.ts` (after the Better Auth handler and
 * `express.json()`).
 */
export const apiRouter = Router()

// Every route below requires a valid session.
apiRouter.use(requireAuth)

// GET /api/me — the authenticated user's own profile.
apiRouter.get('/me', (req, res) => {
  res.json({ user: req.user })
})

// GET /api/users — admin-only user listing. Re-checks role server-side so the
// client-side `requireAdmin` route guard is not the only line of defence.
apiRouter.get('/users', requireAdmin, async (_req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  })
  res.json({ users })
})

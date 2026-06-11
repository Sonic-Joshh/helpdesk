import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import { toNodeHandler } from 'better-auth/node'
import { auth } from './lib/auth.js'
import { apiRouter } from './routes/index.js'

dotenv.config()

// Single source of truth for the allowed origin. Fail closed (matching auth.ts)
// rather than silently defaulting to localhost in a deployed environment.
const clientUrl = process.env.CLIENT_URL
if (!clientUrl) {
  throw new Error('CLIENT_URL environment variable is required')
}
const allowedOrigins = clientUrl.split(',').map((origin) => origin.trim())

const app = express()
const PORT = process.env.PORT ?? 3000

// Baseline security headers. CSP is left to the SPA's static host (the API only
// serves JSON); CORP is set to cross-origin so the separately-hosted SPA can
// read API responses.
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
)

// Bearer-token auth carries no cookies, so credentialed CORS is unnecessary.
app.use(cors({ origin: allowedOrigins }))

// Better Auth handler — must come before express.json()
app.all('/api/auth/*splat', toNodeHandler(auth))

app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// All domain routes are authenticated by default (see routes/index.ts).
app.use('/api', apiRouter)

// Only listen when run directly, so tests can import `app` without binding a port.
if (import.meta.main) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
  })
}

export default app

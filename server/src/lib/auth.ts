import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { bearer } from 'better-auth/plugins'
import { prisma } from './prisma.js'
import { Role } from '../types/roles.js'

const clientUrl = process.env.CLIENT_URL
if (!clientUrl) {
  throw new Error('CLIENT_URL environment variable is required')
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  // Comma-separated list of allowed origins, driven by CLIENT_URL.
  trustedOrigins: clientUrl.split(',').map((origin) => origin.trim()),
  emailAndPassword: { enabled: true, disableSignUp: true },
  // Enabled explicitly so brute-force protection does not depend on NODE_ENV
  // (Better Auth's built-in limiter is off in dev, on in prod by default).
  // The e2e suite sets DISABLE_RATE_LIMIT=true (via server/.env.test) so its
  // repeated sign-ins aren't throttled; dev and prod keep the limiter on.
  rateLimit: {
    enabled: process.env.DISABLE_RATE_LIMIT !== 'true',
    window: 60,
    max: 100,
    customRules: {
      '/sign-in/email': { window: 60, max: 5 },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh once per day
  },
  plugins: [bearer()],
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: Role.AGENT,
        input: false,
      },
    },
  },
})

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

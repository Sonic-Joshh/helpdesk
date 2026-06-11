import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/client.js'
import { randomUUID } from 'crypto'
import { Role } from '../src/types/roles.js'
import { auth } from '../src/lib/auth.js'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

async function main() {
  const email = process.env.ADMIN_SEED_EMAIL
  const password = process.env.ADMIN_SEED_PASSWORD

  if (!email || !password) {
    console.error('ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD must be set in .env')
    process.exit(1)
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    console.log(`Admin already exists (${email}), skipping seed`)
    return
  }

  // Hash with Better Auth's own password hasher (via its runtime context) so the
  // stored credential verifies on sign-in. Hand-rolling scrypt parameters does
  // not round-trip with Better Auth's verifier.
  const ctx = await auth.$context
  const hashed = await ctx.password.hash(password)

  const userId = randomUUID()
  const now = new Date()

  await prisma.user.create({
    data: {
      id: userId,
      email,
      name: 'Admin',
      emailVerified: true,
      role: Role.ADMIN,
      createdAt: now,
      updatedAt: now,
    },
  })

  await prisma.account.create({
    data: {
      id: randomUUID(),
      accountId: userId,
      providerId: 'credential',
      userId,
      password: hashed,
      createdAt: now,
      updatedAt: now,
    },
  })

  console.log(`Admin created: ${email}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())

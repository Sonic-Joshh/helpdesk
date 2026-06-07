import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/client'
import { auth } from '../src/lib/auth'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

async function main() {
  const email = process.env.ADMIN_SEED_EMAIL
  const password = process.env.ADMIN_SEED_PASSWORD

  if (!email || !password) {
    console.error('ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD must be set')
    process.exit(1)
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    console.log('Admin already exists, skipping seed')
    return
  }

  const result = await auth.api.signUpEmail({
    body: { email, password, name: 'Admin' },
  })

  await prisma.user.update({
    where: { id: result.user.id },
    data: { role: 'ADMIN' },
  })

  console.log(`Admin created: ${result.user.email}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())

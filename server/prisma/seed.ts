import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/client'
import bcrypt from 'bcryptjs'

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

  const hashed = await bcrypt.hash(password, 10)
  const admin = await prisma.user.create({
    data: {
      email,
      name: 'Admin',
      password: hashed,
      role: 'ADMIN',
    },
  })

  console.log(`Admin created: ${admin.email}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())

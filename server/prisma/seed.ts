import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/client.js'
import { randomBytes, scrypt, randomUUID } from 'crypto'
import { Role } from '../src/types/roles.js'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = randomBytes(16).toString('hex')
    scrypt(password.normalize('NFKC'), salt, 64, { N: 16384, r: 16, p: 1, maxmem: 128 * 16384 * 16 * 2 }, (err, key) => {
      if (err) reject(err)
      else resolve(`${salt}:${key.toString('hex')}`)
    })
  })
}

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

  const userId = randomUUID()
  const hashed = await hashPassword(password)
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
      accountId: email,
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

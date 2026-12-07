/**
 * Create or drop the test database named in DATABASE_URL. Used by `bun db:test:up`
 * / `bun db:test:down` and the Playwright globalSetup. Connects to the server's
 * `postgres` maintenance database (CREATE/DROP DATABASE can't run inside the
 * target db) using the same host/credentials.
 *
 *   bun scripts/test-db.ts create   # CREATE DATABASE if it doesn't exist
 *   bun scripts/test-db.ts drop     # DROP DATABASE (WITH FORCE) if it exists
 */
import { Client } from 'pg'

const action = process.argv[2]
if (action !== 'create' && action !== 'drop') {
  console.error('Usage: bun scripts/test-db.ts <create|drop>')
  process.exit(1)
}

const url = process.env.DATABASE_URL
if (!url) {
  console.error('DATABASE_URL is required')
  process.exit(1)
}

const target = new URL(url)
const dbName = decodeURIComponent(target.pathname.slice(1))
if (!dbName) {
  console.error(`Could not parse a database name from DATABASE_URL`)
  process.exit(1)
}

// Connect to the maintenance db on the same server.
const admin = new URL(url)
admin.pathname = '/postgres'

const client = new Client({ connectionString: admin.toString() })
await client.connect()

const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName])
const exists = rowCount! > 0

if (action === 'create') {
  if (exists) {
    console.log(`Database "${dbName}" already exists`)
  } else {
    // Identifier can't be parameterized; dbName comes from our own .env, not user input.
    await client.query(`CREATE DATABASE "${dbName}"`)
    console.log(`Created database "${dbName}"`)
  }
} else {
  if (exists) {
    await client.query(`DROP DATABASE "${dbName}" WITH (FORCE)`)
    console.log(`Dropped database "${dbName}"`)
  } else {
    console.log(`Database "${dbName}" does not exist`)
  }
}

await client.end()

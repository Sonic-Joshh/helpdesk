import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import dotenv from 'dotenv'
import type { FullConfig } from '@playwright/test'

// Playwright always runs from the repo root (the playwright.config.ts location),
// so resolve sibling workspaces relative to the current working directory. This
// deliberately avoids `import.meta.url`, which would force Playwright's loader to
// treat this file as ESM while it transpiles to CJS.
const serverDir = path.resolve(process.cwd(), 'server')
const envFile = path.join(serverDir, '.env.test')

/**
 * Parse `server/.env.test` and merge it over the current process env. These
 * values (notably DATABASE_URL → the isolated `postgres-test` DB on :5433) are
 * also exported back onto process.env so playwright.config.ts can read them.
 */
export function loadTestEnv(): NodeJS.ProcessEnv {
  let parsed: Record<string, string> = {}
  try {
    parsed = dotenv.parse(readFileSync(envFile))
  } catch {
    throw new Error(
      `Missing ${envFile}. Copy server/.env.test.example to server/.env.test before running e2e tests.`,
    )
  }
  const env = { ...process.env, ...parsed }
  Object.assign(process.env, parsed)
  return env
}

function run(command: string, env: NodeJS.ProcessEnv) {
  execSync(command, { cwd: serverDir, env, stdio: 'inherit' })
}

/**
 * Bring the test database to a known state before the suite runs: apply all
 * migrations, then seed the admin user. Runs before the webServers start, so
 * the API server boots against an already-migrated, already-seeded database.
 *
 * Assumes the `postgres-test` container is up (`bun db:test:up`). A short retry
 * loop tolerates a database that is still finishing its startup.
 */
async function globalSetup(_config: FullConfig) {
  const env = loadTestEnv()

  for (let attempt = 1; ; attempt++) {
    try {
      run('bunx prisma migrate deploy', env)
      break
    } catch (err) {
      if (attempt >= 10) throw err
      console.log(`Test database not ready yet (attempt ${attempt}/10), retrying…`)
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  }

  run('bunx prisma db seed', env)
}

export default globalSetup

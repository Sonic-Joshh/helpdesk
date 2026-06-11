import { defineConfig, devices } from '@playwright/test'
import { loadTestEnv } from './e2e/global-setup'

// Pull DATABASE_URL (→ isolated postgres-test on :5433), auth secrets, ports,
// and CLIENT_URL from server/.env.test so the API server under test boots
// against the dedicated test database — never the dev one.
const testEnv = loadTestEnv()

const SERVER_PORT = testEnv.PORT ?? '3000'
const CLIENT_PORT = '5173'
const baseURL = testEnv.CLIENT_URL ?? `http://localhost:${CLIENT_PORT}`

export default defineConfig({
  testDir: './e2e',

  // Migrate + seed the test database before anything starts.
  globalSetup: './e2e/global-setup.ts',

  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  use: {
    baseURL,
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Both servers start after globalSetup. The API server is launched with the
  // test env (test DATABASE_URL wins because the app's dotenv.config() does not
  // override already-set vars). Vite proxies /api → the test API server.
  webServer: [
    {
      command: 'bun run src/index.ts',
      cwd: './server',
      url: `http://localhost:${SERVER_PORT}/api/health`,
      env: testEnv,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'bun run dev',
      cwd: './client',
      url: `http://localhost:${CLIENT_PORT}`,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
})

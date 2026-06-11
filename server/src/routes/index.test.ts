import { test, expect, beforeAll, afterAll } from 'bun:test'
import type { Server } from 'http'
import app from '../index.js'

let server: Server
let baseUrl: string

beforeAll(async () => {
  // Bind an ephemeral port; index.ts only auto-listens when run directly.
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('no port')
  baseUrl = `http://127.0.0.1:${address.port}`
})

afterAll(() => {
  server.close()
})

// Core default-deny assertion for the HIGH authorization fix: routes mounted on
// the authenticated router must reject requests with no bearer token, BEFORE any
// privileged work runs. This needs no database — getSession returns null for an
// unauthenticated request.
test('GET /api/me returns 401 without a token', async () => {
  const res = await fetch(`${baseUrl}/api/me`)
  expect(res.status).toBe(401)
})

test('GET /api/users returns 401 without a token', async () => {
  const res = await fetch(`${baseUrl}/api/users`)
  expect(res.status).toBe(401)
})

test('GET /api/users returns 401 with a bogus token (never reaches admin check)', async () => {
  const res = await fetch(`${baseUrl}/api/users`, {
    headers: { Authorization: 'Bearer not-a-real-token' },
  })
  expect(res.status).toBe(401)
})

// Sanity: the unauthenticated health check stays public.
test('GET /api/health stays public', async () => {
  const res = await fetch(`${baseUrl}/api/health`)
  expect(res.status).toBe(200)
})

import { createAuthClient } from 'better-auth/react'
import { inferAdditionalFields } from 'better-auth/client/plugins'

/**
 * Better Auth client.
 *
 * The server runs the `bearer()` plugin, so sessions are carried in an
 * `Authorization: Bearer <token>` header rather than a cookie:
 *   - on every successful request we capture the `set-auth-token` header and
 *     persist it to localStorage,
 *   - on every request we attach the stored token.
 *
 * `inferAdditionalFields` mirrors the custom `role` field declared on the
 * server's user model so `session.user.role` is typed. We declare it inline
 * (rather than importing the server `auth` type) to keep the client build
 * decoupled from the server's Node16 module resolution.
 */
export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: 'string' },
      },
    }),
  ],
  fetchOptions: {
    onSuccess: (ctx) => {
      const token = ctx.response.headers.get('set-auth-token')
      if (token) localStorage.setItem('bearer_token', token)
    },
    auth: {
      type: 'Bearer',
      token: () => localStorage.getItem('bearer_token') ?? '',
    },
  },
})

export const { useSession, signIn, signOut } = authClient

export function clearBearerToken() {
  localStorage.removeItem('bearer_token')
}

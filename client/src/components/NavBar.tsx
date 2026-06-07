import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { clearBearerToken, signOut, useSession } from '../lib/auth-client'

function initials(name: string | undefined | null): string {
  if (!name) return '??'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}

export default function NavBar() {
  const navigate = useNavigate()
  const { data: session } = useSession()
  const [signingOut, setSigningOut] = useState(false)
  const user = session?.user
  const role = (user?.role ?? 'AGENT').toString().toUpperCase()
  const isAdmin = role === 'ADMIN'

  async function handleSignOut() {
    setSigningOut(true)
    await signOut({ fetchOptions: { onSuccess: clearBearerToken } })
    clearBearerToken()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-paper-edge bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        {/* brand + nav */}
        <div className="flex items-center gap-8">
          <NavLink to="/" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-sm bg-vermilion font-display text-lg font-semibold leading-none text-paper">
              H
            </span>
            <span className="font-display text-xl tracking-tight">Helpdesk</span>
          </NavLink>
        </div>

        {/* user + sign out */}
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 sm:flex">
            <div className="text-right leading-tight">
              <div className="text-sm font-semibold text-ink">{user?.name ?? '—'}</div>
              <div
                className={[
                  'font-mono text-[0.6rem] uppercase tracking-[0.2em]',
                  isAdmin ? 'text-vermilion' : 'text-ink-faint',
                ].join(' ')}
              >
                {role}
              </div>
            </div>
            <span
              className={[
                'grid h-9 w-9 place-items-center rounded-full font-mono text-xs font-semibold',
                isAdmin
                  ? 'bg-vermilion/15 text-vermilion-dim ring-1 ring-vermilion/30'
                  : 'bg-ink text-paper',
              ].join(' ')}
              title={user?.email ?? undefined}
            >
              {initials(user?.name)}
            </span>
          </div>

          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="rounded-md border border-paper-edge px-3.5 py-2 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft transition hover:border-vermilion hover:text-vermilion disabled:opacity-60"
          >
            {signingOut ? '…' : 'Sign out'}
          </button>
        </div>
      </div>
    </header>
  )
}

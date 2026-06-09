import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { LifeBuoy, LogOut, Loader2 } from 'lucide-react'
import { clearBearerToken, signOut, useSession } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'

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

  async function handleSignOut() {
    setSigningOut(true)
    await signOut({ fetchOptions: { onSuccess: clearBearerToken } })
    clearBearerToken()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <LifeBuoy className="size-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">Helpdesk</span>
          </Link>

          {role === 'ADMIN' && (
            <nav className="flex items-center gap-1 text-sm font-medium">
              <NavLink
                to="/users"
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 transition-colors hover:bg-muted hover:text-foreground ${
                    isActive ? 'text-foreground' : 'text-muted-foreground'
                  }`
                }
              >
                Users
              </NavLink>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 sm:flex">
            <div className="text-right leading-tight">
              <div className="text-sm font-medium">{user?.name ?? '—'}</div>
              <div className="text-xs text-muted-foreground">{role}</div>
            </div>
            <span
              className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
              title={user?.email ?? undefined}
            >
              {initials(user?.name)}
            </span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            {signingOut ? (
              <Loader2 className="animate-spin" />
            ) : (
              <LogOut />
            )}
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </div>
    </header>
  )
}

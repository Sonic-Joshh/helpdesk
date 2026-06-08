import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useSession } from '../lib/auth-client'
import NavBar from './NavBar'

/**
 * Gate for authenticated routes. While the session is resolving we show a
 * branded loader; with no session we bounce to /login; otherwise we render
 * the page inside the app shell (persistent nav bar).
 */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession()

  if (isPending) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper">
        <div className="flex flex-col items-center gap-4">
          <span className="animate-pulse-dot inline-block h-2.5 w-2.5 rounded-full bg-vermilion" />
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-ink-faint">
            Connecting…
          </span>
        </div>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-paper">
      <NavBar />
      <main>{children}</main>
    </div>
  )
}

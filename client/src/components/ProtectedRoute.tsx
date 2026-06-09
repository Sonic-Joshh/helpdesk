import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { Loader2 } from 'lucide-react'
import { useSession } from '@/lib/auth-client'
import NavBar from '@/components/NavBar'

/**
 * Gate for authenticated routes. While the session is resolving we show a
 * spinner; with no session we bounce to /login; otherwise we render the page
 * inside the app shell (persistent nav bar).
 *
 * Pass `requireAdmin` to restrict a route to ADMIN users — non-admins are
 * redirected home rather than shown the page.
 */
export default function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: ReactNode
  requireAdmin?: boolean
}) {
  const { data: session, isPending } = useSession()

  if (isPending) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="size-6 animate-spin text-primary" />
          <span className="text-sm">Loading…</span>
        </div>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (requireAdmin && session.user.role !== 'ADMIN') {
    return <Navigate to="/" replace />
  }

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <main>{children}</main>
    </div>
  )
}

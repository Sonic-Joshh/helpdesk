import { useSession } from '../lib/auth-client'

function formatDate(value: string | Date | undefined): string {
  if (!value) return '—'
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function Dashboard() {
  const { data: session } = useSession()
  const user = session?.user
  const firstName = user?.name?.trim().split(/\s+/)[0] ?? 'there'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  // Every field below comes straight from the authenticated session — no mock data.
  const fields = [
    { label: 'Name', value: user?.name ?? '—' },
    { label: 'Email', value: user?.email ?? '—' },
    { label: 'Role', value: (user?.role ?? '—').toString() },
    { label: 'Email verified', value: user?.emailVerified ? 'Yes' : 'No' },
    { label: 'Member since', value: formatDate(user?.createdAt) },
    { label: 'Session expires', value: formatDate(session?.session?.expiresAt) },
  ]

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <section className="animate-rise">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-vermilion">
          {greeting}
        </p>
        <h1 className="mt-2 font-display text-5xl tracking-tight sm:text-6xl">
          Welcome back, {firstName}
          <span className="text-vermilion">.</span>
        </h1>
        <p className="mt-3 max-w-xl text-ink-soft">
          You&apos;re signed in. Authentication is the only feature wired up so
          far — everything below is read live from your session.
        </p>
      </section>

      <section
        className="mt-10 overflow-hidden rounded-lg border border-paper-edge animate-rise"
        style={{ animationDelay: '0.1s' }}
      >
        <div className="flex items-center gap-2 border-b border-paper-edge bg-paper-dim/40 px-5 py-3">
          <span className="animate-pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-sage" />
          <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-ink-soft">
            Authenticated session
          </h2>
        </div>
        <dl className="divide-y divide-paper-edge">
          {fields.map((f) => (
            <div key={f.label} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <dt className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-ink-faint">
                {f.label}
              </dt>
              <dd className="text-right font-medium text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}

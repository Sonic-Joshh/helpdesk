import { ShieldCheck } from 'lucide-react'
import { useSession } from '@/lib/auth-client'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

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
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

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
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">{greeting}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
          Welcome back, {firstName}
        </h1>
        <p className="mt-2 text-muted-foreground">
          You&apos;re signed in. Authentication is the only feature wired up so
          far — everything below is read live from your session.
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-primary" />
            Authenticated session
          </CardTitle>
          <CardDescription>Live values from your current session</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="divide-y">
            {fields.map((f) => (
              <div
                key={f.label}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <dt className="text-sm text-muted-foreground">{f.label}</dt>
                <dd className="text-right text-sm font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}

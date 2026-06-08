import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router'
import { signIn, useSession } from '../lib/auth-client'

const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginValues = z.infer<typeof loginSchema>

const fieldBase =
  'w-full rounded-md border bg-paper-dim/60 px-4 py-3 text-ink placeholder:text-ink-faint/60 outline-none transition focus:bg-paper focus:ring-2 focus:border-vermilion'

function fieldClass(hasError: boolean): string {
  return `${fieldBase} ${
    hasError ? 'border-vermilion focus:ring-vermilion/30' : 'border-paper-edge focus:ring-vermilion/25'
  }`
}

export default function Login() {
  const navigate = useNavigate()
  const { data: session } = useSession()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  // Already signed in → skip the login screen.
  useEffect(() => {
    if (session) navigate('/', { replace: true })
  }, [session, navigate])

  async function onSubmit(values: LoginValues) {
    const { error } = await signIn.email(values)
    if (error) {
      setError('root', {
        message: error.message ?? 'Those credentials were not recognised.',
      })
      return
    }
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.08fr_0.92fr] font-sans text-ink">
      {/* ── Brand panel ─────────────────────────────────────────── */}
      <aside className="relative hidden overflow-hidden bg-night text-paper lg:flex lg:flex-col lg:justify-between p-12 xl:p-16 grain">
        <div className="absolute inset-0 gridlines" aria-hidden />
        <div
          className="absolute -left-40 top-1/3 h-[34rem] w-[34rem] rounded-full blur-[120px]"
          style={{ background: 'radial-gradient(circle, rgba(214,69,43,0.38), transparent 70%)' }}
          aria-hidden
        />
        <div
          className="absolute -right-32 -bottom-24 h-[26rem] w-[26rem] rounded-full blur-[120px]"
          style={{ background: 'radial-gradient(circle, rgba(224,162,60,0.22), transparent 70%)' }}
          aria-hidden
        />

        {/* masthead */}
        <header className="relative z-10 flex items-center justify-between animate-fade">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-sm bg-vermilion font-display text-xl font-semibold leading-none text-paper">
              H
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.34em] text-paper/70">
              Helpdesk
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.28em] text-paper/55">
            <span className="animate-pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-vermilion" />
            systems nominal
          </div>
        </header>

        {/* statement */}
        <div className="relative z-10 flex flex-1 items-center">
          <div className="max-w-xl">
            <p
              className="mb-6 font-mono text-xs uppercase tracking-[0.3em] text-amber animate-rise"
              style={{ animationDelay: '0.05s' }}
            >
              AI dispatch · ticket triage
            </p>
            <h1
              className="font-display text-6xl leading-[0.95] tracking-tight xl:text-7xl animate-rise"
              style={{ animationDelay: '0.12s' }}
            >
              Every message,
              <br />
              answered
              <span className="text-vermilion">.</span>
            </h1>
            <p
              className="mt-7 max-w-md text-lg leading-relaxed text-paper/70 animate-rise"
              style={{ animationDelay: '0.2s' }}
            >
              Inbound support, classified and resolved before it lands on a desk.
              What can&apos;t be automated, we route to you — with the full
              thread, summarised.
            </p>
          </div>
        </div>
      </aside>

      {/* ── Form panel ──────────────────────────────────────────── */}
      <main className="relative flex items-center justify-center bg-paper px-6 py-12 sm:px-10 grain">
        <div className="relative z-10 w-full max-w-sm">
          {/* compact mark for mobile */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-sm bg-vermilion font-display text-xl font-semibold leading-none text-paper">
              H
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.34em] text-ink-soft">
              Helpdesk
            </span>
          </div>

          <p
            className="font-mono text-xs uppercase tracking-[0.3em] text-vermilion animate-rise"
            style={{ animationDelay: '0.05s' }}
          >
            Agent console
          </p>
          <h2
            className="mt-3 font-display text-5xl tracking-tight animate-rise"
            style={{ animationDelay: '0.12s' }}
          >
            Sign in
          </h2>
          <p
            className="mt-3 text-ink-soft animate-rise"
            style={{ animationDelay: '0.18s' }}
          >
            Authenticate to reach the dispatch queue.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-9 space-y-5">
            <div className="animate-rise" style={{ animationDelay: '0.24s' }}>
              <label
                htmlFor="email"
                className="mb-2 block font-mono text-[0.7rem] uppercase tracking-[0.24em] text-ink-faint"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                aria-invalid={!!errors.email}
                placeholder="agent@helpdesk.io"
                className={fieldClass(!!errors.email)}
                {...register('email')}
              />
              {errors.email && (
                <p className="mt-1.5 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-vermilion-dim">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="animate-rise" style={{ animationDelay: '0.3s' }}>
              <label
                htmlFor="password"
                className="mb-2 block font-mono text-[0.7rem] uppercase tracking-[0.24em] text-ink-faint"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                placeholder="••••••••••••"
                className={fieldClass(!!errors.password)}
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1.5 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-vermilion-dim">
                  {errors.password.message}
                </p>
              )}
            </div>

            {errors.root && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-vermilion/30 bg-vermilion/8 px-4 py-3 text-sm text-vermilion-dim animate-fade"
              >
                <span className="mt-0.5 font-mono text-xs">!</span>
                <span>{errors.root.message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-md bg-ink px-4 py-3.5 font-medium text-paper transition hover:bg-vermilion disabled:cursor-not-allowed disabled:opacity-70 animate-rise"
              style={{ animationDelay: '0.36s' }}
            >
              <span
                className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-paper/15 group-hover:animate-sheen"
                aria-hidden
              />
              <span className="relative z-10">
                {isSubmitting ? 'Authenticating…' : 'Enter console'}
              </span>
              {!isSubmitting && (
                <span className="relative z-10 transition-transform group-hover:translate-x-1">
                  →
                </span>
              )}
            </button>
          </form>

          <p
            className="mt-8 border-t border-paper-edge pt-5 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-ink-faint animate-fade"
          >
            Accounts are provisioned by an administrator.
          </p>
        </div>
      </main>
    </div>
  )
}

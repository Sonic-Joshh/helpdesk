import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router'
import {
  Loader2,
  LifeBuoy,
  Eye,
  EyeOff,
  Sparkles,
  Zap,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react'
import { signIn, useSession } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'

const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginValues = z.infer<typeof loginSchema>

const highlights = [
  { icon: Sparkles, text: 'Reads, sorts, and replies in seconds.' },
  { icon: Zap, text: 'Resolves the routine. Escalates the rest.' },
  { icon: ShieldCheck, text: 'Grounded in your knowledge base.' },
]

export default function Login() {
  const navigate = useNavigate()
  const { data: session } = useSession()
  const [showPassword, setShowPassword] = useState(false)
  const form = useForm<LoginValues>({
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
      form.setError('root', {
        message: error.message ?? 'Those credentials were not recognised.',
      })
      return
    }
    navigate('/', { replace: true })
  }

  const { isSubmitting } = form.formState
  const rootError = form.formState.errors.root?.message

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* ─────────────────────────  Left · marketing panel  ───────────────────────── */}
      <aside className="relative hidden overflow-hidden bg-[#06122b] text-white lg:flex lg:flex-col">
        {/* aurora colour blooms */}
        <div
          aria-hidden
          className="animate-aurora pointer-events-none absolute -left-32 -top-40 h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle_at_center,oklch(0.62_0.21_257)_0%,transparent_65%)] opacity-80 blur-[2px]"
        />
        <div
          aria-hidden
          className="animate-aurora-slow pointer-events-none absolute -bottom-48 -right-24 h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle_at_center,oklch(0.55_0.2_280)_0%,transparent_60%)] opacity-70"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/3 top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,oklch(0.72_0.13_200)_0%,transparent_60%)] opacity-40 blur-sm"
        />
        {/* grain + vignette */}
        <div
          aria-hidden
          className="grain-overlay pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_0%,transparent_40%,rgba(0,0,0,0.45)_100%)]"
        />

        {/* content */}
        <div className="relative z-10 flex h-full flex-col justify-between p-12 xl:p-16">
          <div className="flex items-center gap-3 duration-700 animate-in fade-in slide-in-from-top-2">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-md">
              <LifeBuoy className="size-5" />
            </div>
            <span className="text-[17px] font-semibold tracking-tight">
              Helpdesk
            </span>
          </div>

          <div className="max-w-md">
            <h1 className="font-heading text-balance text-5xl font-semibold leading-[1.05] tracking-tight duration-700 animate-in fade-in slide-in-from-bottom-3 xl:text-6xl">
              Support,
              <br />
              beautifully
              <br />
              <span className="bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                resolved.
              </span>
            </h1>
            <p className="mt-6 max-w-sm text-balance text-[15px] leading-relaxed text-white/60 duration-700 animate-in fade-in slide-in-from-bottom-3 [animation-delay:120ms]">
              Every conversation, intelligently handled. Sign in to your console.
            </p>
          </div>

          <ul className="space-y-4">
            {highlights.map(({ icon: Icon, text }, i) => (
              <li
                key={text}
                className="flex items-start gap-3 text-sm text-white/70 duration-700 animate-in fade-in slide-in-from-bottom-2 fill-mode-both"
                style={{ animationDelay: `${260 + i * 90}ms` }}
              >
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                  <Icon className="size-3.5" />
                </span>
                <span className="leading-relaxed">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* ─────────────────────────  Right · sign-in form  ───────────────────────── */}
      <main className="relative flex items-center justify-center bg-background px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm duration-700 animate-in fade-in slide-in-from-bottom-4">
          {/* compact brand — only when the marketing panel is hidden */}
          <div className="mb-10 flex items-center gap-2.5 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <LifeBuoy className="size-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">Helpdesk</span>
          </div>

          <div className="mb-8">
            <h2 className="font-heading text-3xl font-semibold tracking-tight">
              Sign in
            </h2>
            <p className="mt-2 text-[15px] text-muted-foreground">
              Enter your details to continue to your console.
            </p>
          </div>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              noValidate
              className="grid gap-5"
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel className="text-[13px] font-medium text-muted-foreground">
                      Email
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        autoComplete="email"
                        placeholder="agent@helpdesk.io"
                        aria-invalid={fieldState.invalid || !!rootError}
                        className="h-12 rounded-xl border-border/70 bg-muted/40 px-4 text-[15px] shadow-sm transition-colors focus-visible:bg-background aria-invalid:border-red-400/70 aria-invalid:ring-2 aria-invalid:ring-red-500/15"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel className="text-[13px] font-medium text-muted-foreground">
                      Password
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          placeholder="••••••••••••"
                          aria-invalid={fieldState.invalid || !!rootError}
                          className="h-12 rounded-xl border-border/70 bg-muted/40 px-4 pr-11 text-[15px] shadow-sm transition-colors focus-visible:bg-background aria-invalid:border-red-400/70 aria-invalid:ring-2 aria-invalid:ring-red-500/15"
                          {...field}
                        />
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          {showPassword ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {rootError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 text-[13px] font-medium leading-snug text-red-600 duration-300 animate-in fade-in slide-in-from-top-1 dark:text-red-400"
                >
                  <AlertCircle className="mt-px size-4 shrink-0" />
                  <span>{rootError}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
                className="mt-1 h-12 w-full rounded-xl text-[15px] font-medium shadow-sm shadow-primary/25 transition active:scale-[0.99]"
              >
                {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          </Form>

          <p className="mt-8 text-center text-[13px] text-muted-foreground">
            Accounts are created by your administrator.
          </p>
        </div>
      </main>
    </div>
  )
}

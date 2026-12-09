import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Building2, Eye, EyeOff, Lock, Mail, ShieldCheck, UserRound } from 'lucide-react'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import { Checkbox, Input } from '@/components/ui/Field'
import DemoNotice from '@/components/common/DemoNotice'
import useAuth from '@/hooks/useAuth'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { DEMO_ACCOUNTS, DEMO_PASSWORD, ROLE_HOME, ROLE_LABELS } from '@/data/users'

const ROLE_ICONS = { tenant: UserRound, owner: Building2, admin: ShieldCheck }

export default function Login() {
  useDocumentTitle('Log in')
  const { user, login, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get('redirect')
  const [form, setForm] = useState({ email: '', password: '', remember: true })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [loadingAccount, setLoadingAccount] = useState(null)

  const finish = (signedIn) => {
    toast({ title: `Welcome back, ${signedIn.name.split(' ')[0]}`, description: `Signed in to the ${ROLE_LABELS[signedIn.role]} demo workspace.` })
    const target = redirect && redirect.startsWith(`/${signedIn.role}`) ? redirect : redirect && !/^\/(tenant|owner|admin)/.test(redirect) ? redirect : ROLE_HOME[signedIn.role]
    navigate(target, { replace: true })
  }

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address'
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters'
    setErrors(next)
    if (Object.keys(next).length) return
    setLoadingAccount('form')
    try {
      finish(await login(form.email, form.password))
    } catch (err) {
      setErrors({ form: err.message })
      setLoadingAccount(null)
    }
  }

  const quickLogin = async (account) => {
    setForm((f) => ({ ...f, email: account.email, password: DEMO_PASSWORD }))
    setLoadingAccount(account.id)
    finish(await login(account.email, DEMO_PASSWORD))
  }

  if (user && !loadingAccount) {
    return (
      <div className="text-center">
        <Avatar name={user.name} size="lg" className="mx-auto" />
        <h1 className="mt-4 text-2xl font-semibold">You're signed in</h1>
        <p className="mt-1 text-slate-500">
          as {user.name} ({ROLE_LABELS[user.role]})
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button to={ROLE_HOME[user.role]}>Go to dashboard</Button>
          <Button variant="outline" onClick={() => logout()}>
            Switch account
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold sm:text-3xl">Welcome back</h1>
      <p className="mt-2 text-slate-500">Log in to manage your stay, property or platform.</p>

      <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
        {errors.form && <p className="rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700 ring-1 ring-rose-200">{errors.form}</p>}
        <Input
          label="Email"
          type="email"
          icon={Mail}
          autoComplete="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          error={errors.email}
          placeholder="you@example.com"
        />
        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            icon={Lock}
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            error={errors.password}
            inputClassName="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute top-[34px] right-2.5 rounded p-1 text-slate-400 hover:text-slate-700"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        <div className="flex items-center justify-between">
          <Checkbox label="Remember me" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} />
          <button
            type="button"
            className="text-sm font-medium text-brand-700 hover:underline"
            onClick={() => toast({ title: 'Password reset is not available yet', description: 'It will be enabled with the authentication service in Phase 2.', tone: 'info' })}
          >
            Forgot password?
          </button>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={loadingAccount === 'form'}>
          Log in
        </Button>
      </form>

      <div className="my-8 flex items-center gap-3 text-xs font-medium tracking-wide text-slate-400 uppercase">
        <span className="h-px flex-1 bg-slate-200" /> Or try a demo account <span className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="grid gap-2.5">
        {DEMO_ACCOUNTS.map((account) => {
          const Icon = ROLE_ICONS[account.role]
          return (
            <button
              key={account.id}
              type="button"
              onClick={() => quickLogin(account)}
              disabled={Boolean(loadingAccount)}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition hover:border-brand-300 hover:bg-brand-50/40 disabled:opacity-60"
            >
              <span className="grid size-9 place-items-center rounded-lg bg-brand-50 text-brand-700">
                <Icon className="size-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-slate-900">{ROLE_LABELS[account.role]}</span>
                <span className="block truncate text-xs text-slate-500">{account.email}</span>
              </span>
              <span className="text-xs font-medium text-brand-700">{loadingAccount === account.id ? 'Signing in…' : 'Use →'}</span>
            </button>
          )
        })}
      </div>

      <DemoNotice className="mt-6">
        Demo authentication only. Use any demo email with password <span className="font-mono font-semibold">{DEMO_PASSWORD}</span>. No real accounts or credentials are involved.
      </DemoNotice>

      <p className="mt-8 text-center text-sm text-slate-500">
        New to PGNest?{' '}
        <Link to="/register" className="font-medium text-brand-700 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}

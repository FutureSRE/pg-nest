import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Building2, Check, Lock, Mail, Phone, UserRound } from 'lucide-react'
import Button from '@/components/ui/Button'
import { Checkbox, Input, Select } from '@/components/ui/Field'
import { cx } from '@/components/ui/cx'
import DemoNotice from '@/components/common/DemoNotice'
import useAuth from '@/hooks/useAuth'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { ROLE_HOME } from '@/data/users'
import { CITY_NAMES } from '@/data/cities'

const ROLES = [
  { value: 'tenant', title: "I'm looking for a PG", text: 'Search, book and manage your stay', icon: UserRound },
  { value: 'owner', title: 'I want to list my PG', text: 'Manage rooms, tenants and rent', icon: Building2 },
]

function passwordScore(pw) {
  let score = 0
  if (pw.length >= 8) score += 1
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1
  if (/\d/.test(pw)) score += 1
  if (/[^A-Za-z0-9]/.test(pw)) score += 1
  return score
}

const STRENGTH = [
  { label: 'Too weak', color: 'bg-rose-500' },
  { label: 'Weak', color: 'bg-rose-500' },
  { label: 'Fair', color: 'bg-amber-500' },
  { label: 'Good', color: 'bg-brand-500' },
  { label: 'Strong', color: 'bg-emerald-500' },
]

export default function Register() {
  useDocumentTitle('Create account')
  const [searchParams] = useSearchParams()
  const { register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    role: searchParams.get('role') === 'owner' ? 'owner' : 'tenant',
    name: '',
    email: '',
    phone: '',
    business: '',
    city: '',
    password: '',
    confirm: '',
    terms: false,
  })

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const score = passwordScore(form.password)

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Enter your full name'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address'
    if (!/^[+\d][\d\s-]{9,14}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number'
    if (form.role === 'owner' && !form.business.trim()) next.business = 'Enter your PG or business name'
    if (form.role === 'owner' && !form.city) next.city = 'Choose a city'
    if (score < 2) next.password = 'Use 8+ characters with a mix of letters, numbers or symbols'
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match'
    if (!form.terms) next.terms = 'Please accept the terms to continue'
    setErrors(next)
    if (Object.keys(next).length) return

    setSubmitting(true)
    const user = await register({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), role: form.role })
    toast({ title: 'Account created', description: 'You are exploring the demo workspace with sample data.' })
    navigate(ROLE_HOME[user.role], { replace: true })
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold sm:text-3xl">Create your account</h1>
      <p className="mt-2 text-slate-500">Join PGNest in under a minute.</p>

      <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
        <fieldset>
          <legend className="sr-only">Account type</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROLES.map(({ value, title, text, icon: Icon }) => {
              const active = form.role === value
              return (
                <label
                  key={value}
                  className={cx(
                    'relative flex cursor-pointer flex-col gap-1 rounded-xl border p-4 transition',
                    active ? 'border-brand-600 bg-brand-50/60 ring-3 ring-brand-100' : 'border-slate-200 hover:border-slate-300',
                  )}
                >
                  <input type="radio" name="role" value={value} checked={active} onChange={set('role')} className="sr-only" />
                  <Icon className={cx('size-5', active ? 'text-brand-700' : 'text-slate-400')} />
                  <span className="mt-1 text-sm font-semibold text-slate-900">{title}</span>
                  <span className="text-xs text-slate-500">{text}</span>
                  {active && <Check className="absolute top-3 right-3 size-4 text-brand-700" />}
                </label>
              )
            })}
          </div>
        </fieldset>

        <Input label="Full name" icon={UserRound} value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Email" type="email" icon={Mail} value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
          <Input label="Phone" type="tel" icon={Phone} value={form.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" placeholder="+91 98765 43210" />
        </div>

        {form.role === 'owner' && (
          <div className="grid animate-fade-in gap-4 sm:grid-cols-2">
            <Input label="PG / business name" icon={Building2} value={form.business} onChange={set('business')} error={errors.business} />
            <Select label="City" value={form.city} onChange={set('city')} options={CITY_NAMES} placeholder="Select city" error={errors.city} />
          </div>
        )}

        <div>
          <Input label="Password" type="password" icon={Lock} value={form.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
          {form.password && (
            <div className="mt-2 flex items-center gap-3">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <span key={i} className={cx('h-1.5 flex-1 rounded-full', i <= score ? STRENGTH[score].color : 'bg-slate-200')} />
                ))}
              </div>
              <span className="text-xs font-medium text-slate-500">{STRENGTH[score].label}</span>
            </div>
          )}
        </div>
        <Input label="Confirm password" type="password" icon={Lock} value={form.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />

        <div>
          <Checkbox checked={form.terms} onChange={set('terms')} label="I agree to the PGNest Terms of Service and Privacy Policy." />
          {errors.terms && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.terms}</p>}
        </div>

        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Create account
        </Button>
      </form>

      <DemoNotice className="mt-6">Registration is simulated in Phase 1. Your details stay in this browser and no account is created on a server.</DemoNotice>

      <p className="mt-8 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand-700 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  )
}

import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, ArrowRight, Building2, CalendarDays, Check, CheckCircle2, CreditCard, Landmark, MapPin, Smartphone } from 'lucide-react'
import Container from '@/components/common/Container'
import PGImage from '@/components/common/PGImage'
import DemoNotice from '@/components/common/DemoNotice'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'
import { Checkbox, Input, Select, Textarea } from '@/components/ui/Field'
import { cx } from '@/components/ui/cx'
import useAuth from '@/hooks/useAuth'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { pgService } from '@/services/pgService'
import { BOOKING_FEE, bookingService } from '@/services/bookingService'
import { ROOM_TYPES } from '@/data/amenities'
import { formatCurrency, formatDate, toISODate } from '@/services/format'

const STEPS = ['Room & dates', 'Your details', 'Review & confirm']
const DURATIONS = [3, 6, 11, 12].map((m) => ({ value: String(m), label: `${m} months` }))
const PAYMENT_METHODS = [
  { value: 'upi', label: 'UPI', icon: Smartphone, hint: 'Google Pay, PhonePe, Paytm' },
  { value: 'card', label: 'Debit / credit card', icon: CreditCard, hint: 'Visa, Mastercard, RuPay' },
  { value: 'netbanking', label: 'Net banking', icon: Landmark, hint: 'All major banks' },
]

function Stepper({ step }) {
  return (
    <ol className="flex items-center gap-2 sm:gap-4">
      {STEPS.map((label, i) => {
        const done = i < step
        const active = i === step
        return (
          <li key={label} className="flex flex-1 items-center gap-2 sm:gap-3">
            <span
              className={cx(
                'grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold ring-2 transition',
                done ? 'bg-brand-700 text-white ring-brand-700' : active ? 'bg-white text-brand-700 ring-brand-600' : 'bg-white text-slate-400 ring-slate-200',
              )}
              aria-current={active ? 'step' : undefined}
            >
              {done ? <Check className="size-4" /> : i + 1}
            </span>
            <span className={cx('hidden text-sm font-medium sm:block', active || done ? 'text-slate-900' : 'text-slate-400')}>{label}</span>
            {i < STEPS.length - 1 && <span className={cx('h-0.5 flex-1 rounded', done ? 'bg-brand-600' : 'bg-slate-200')} />}
          </li>
        )
      })}
    </ol>
  )
}

export default function Booking() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const pg = pgService.lookup(id)
  const [today] = useState(() => toISODate(new Date()))

  const initialRoom = pg?.roomTypes.find((r) => r.type === searchParams.get('room') && r.availableBeds > 0) ?? pg?.roomTypes.find((r) => r.availableBeds > 0)
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    roomType: initialRoom?.type ?? '',
    moveIn: searchParams.get('date') ?? '',
    duration: '11',
    name: user?.role === 'tenant' ? user.name : '',
    email: user?.role === 'tenant' ? user.email : '',
    phone: user?.role === 'tenant' ? (user.phone ?? '') : '',
    occupation: 'Working professional',
    organisation: '',
    requests: '',
    payment: 'upi',
    agree: false,
  })

  useDocumentTitle(pg ? `Book · ${pg.name}` : 'Booking')

  if (!pg) {
    return (
      <Container className="py-20">
        <EmptyState icon={Building2} title="PG not found" description="Choose a PG to start a booking." action={<Button to="/pgs">Browse PGs</Button>} />
      </Container>
    )
  }

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const room = pg.roomTypes.find((r) => r.type === form.roomType)

  const validate = (s) => {
    const next = {}
    if (s === 0) {
      if (!room) next.roomType = 'Choose a room type'
      if (!form.moveIn) next.moveIn = 'Choose a move-in date'
      else if (form.moveIn < today) next.moveIn = 'Move-in date cannot be in the past'
    }
    if (s === 1) {
      if (form.name.trim().length < 2) next.name = 'Enter your full name'
      if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address'
      if (!/^[+\d][\d\s-]{9,14}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number'
      if (!form.organisation.trim()) next.organisation = form.occupation === 'Student' ? 'Enter your college' : 'Enter your company'
    }
    if (s === 2 && !form.agree) next.agree = 'Please accept the house rules and booking terms'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const next = () => validate(step) && setStep((s) => s + 1)
  const back = () => setStep((s) => s - 1)

  const confirm = async () => {
    if (!validate(2)) return
    setSubmitting(true)
    const booking = await bookingService.create({
      pgId: pg.id,
      roomType: form.roomType,
      moveIn: form.moveIn,
      duration: Number(form.duration),
      monthlyRent: room.price,
      tenantName: form.name,
      email: form.email,
      phone: form.phone,
    })
    setSubmitting(false)
    setConfirmation(booking)
  }

  if (confirmation) {
    return (
      <Container className="max-w-2xl py-16">
        <Card className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
            <CheckCircle2 className="size-8" />
          </span>
          <h1 className="mt-6 text-2xl font-semibold">Booking request submitted</h1>
          <p className="mt-2 text-slate-600">
            Your request <span className="font-semibold text-slate-900">{confirmation.id}</span> has been sent to the owner of {pg.name}. You’ll be notified once it’s approved.
          </p>
          <dl className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-4 rounded-xl bg-slate-50 p-5 text-left text-sm">
            <div>
              <dt className="text-slate-500">Room</dt>
              <dd className="font-medium text-slate-900">{ROOM_TYPES[confirmation.roomType]}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Move-in</dt>
              <dd className="font-medium text-slate-900">{formatDate(confirmation.moveIn)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Duration</dt>
              <dd className="font-medium text-slate-900">{confirmation.duration} months</dd>
            </div>
            <div>
              <dt className="text-slate-500">Status</dt>
              <dd className="font-medium text-amber-700">Pending owner approval</dd>
            </div>
          </dl>
          <DemoNotice className="mt-6 text-left">
            Demo mode: no payment was collected and the owner was not notified. The request is stored only in this browser
            {user?.role === 'tenant' ? ' and now appears in your Booking History.' : '. Log in as the demo tenant to see it in Booking History.'}
          </DemoNotice>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {user?.role === 'tenant' ? <Button to="/tenant/bookings">View my bookings</Button> : <Button to="/login?redirect=%2Ftenant%2Fbookings">Log in to track</Button>}
            <Button to="/pgs" variant="outline">
              Browse more PGs
            </Button>
          </div>
        </Card>
      </Container>
    )
  }

  const payableNow = BOOKING_FEE
  const dueAtMoveIn = room ? room.price + room.deposit - BOOKING_FEE : 0

  return (
    <div className="pb-16">
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-6">
          <Link to={`/pgs/${pg.id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800">
            <ArrowLeft className="size-4" /> Back to {pg.name}
          </Link>
          <h1 className="mt-3 text-2xl font-semibold">Book your bed</h1>
          <div className="mt-6 max-w-2xl">
            <Stepper step={step} />
          </div>
        </Container>
      </section>

      <Container className="grid gap-8 py-8 lg:grid-cols-[1fr_360px]">
        <Card>
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold">Choose your room</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {pg.roomTypes.map((r) => {
                    const disabled = r.availableBeds === 0
                    const active = form.roomType === r.type
                    return (
                      <label
                        key={r.type}
                        className={cx(
                          'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition',
                          active ? 'border-brand-600 bg-brand-50/50 ring-3 ring-brand-100' : 'border-slate-200 hover:border-slate-300',
                          disabled && 'cursor-not-allowed opacity-50',
                        )}
                      >
                        <input type="radio" name="roomType" value={r.type} checked={active} disabled={disabled} onChange={set('roomType')} className="mt-1 accent-brand-700" />
                        <span className="flex-1">
                          <span className="block font-medium text-slate-900">{ROOM_TYPES[r.type]}</span>
                          <span className="block text-sm text-slate-600">
                            {formatCurrency(r.price)}/mo · deposit {formatCurrency(r.deposit)}
                          </span>
                          <span className={cx('mt-1 block text-xs font-medium', disabled ? 'text-rose-600' : 'text-emerald-700')}>
                            {disabled ? 'Fully booked' : `${r.availableBeds} beds available`}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
                {errors.roomType && <p className="mt-2 text-xs font-medium text-rose-600">{errors.roomType}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Move-in date" type="date" min={today} value={form.moveIn} onChange={set('moveIn')} error={errors.moveIn} icon={CalendarDays} required />
                <Select label="Planned stay" value={form.duration} onChange={set('duration')} options={DURATIONS} hint="Minimum stay is 3 months" />
              </div>
              <Link to={`/pgs/${pg.id}/availability?room=${form.roomType}`} className="inline-block text-sm font-medium text-brand-700 hover:underline">
                Not sure? Check the availability calendar →
              </Link>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold">Your details</h2>
              {!user && (
                <p className="text-sm text-slate-500">
                  Already have an account?{' '}
                  <Link to={`/login?redirect=${encodeURIComponent(`/book/${pg.id}`)}`} className="font-medium text-brand-700 hover:underline">
                    Log in
                  </Link>{' '}
                  to prefill your details.
                </p>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Full name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" required />
                <Input label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" required />
                <Input label="Phone number" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="+91 98765 43210" autoComplete="tel" required />
                <Select label="I am a" value={form.occupation} onChange={set('occupation')} options={['Working professional', 'Student', 'Other']} />
                <Input
                  className="sm:col-span-2"
                  label={form.occupation === 'Student' ? 'College / university' : 'Company / organisation'}
                  value={form.organisation}
                  onChange={set('organisation')}
                  error={errors.organisation}
                  required
                />
                <Textarea className="sm:col-span-2" label="Special requests (optional)" rows={3} value={form.requests} onChange={set('requests')} placeholder="e.g. lower floor, quiet room, early check-in" />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold">Review & confirm</h2>
              <dl className="grid gap-4 rounded-xl bg-slate-50 p-5 text-sm sm:grid-cols-2">
                {[
                  ['Room', ROOM_TYPES[form.roomType]],
                  ['Move-in', formatDate(form.moveIn)],
                  ['Planned stay', `${form.duration} months`],
                  ['Resident', form.name],
                  ['Email', form.email],
                  ['Phone', form.phone],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="font-medium text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
              <fieldset>
                <legend className="mb-3 text-sm font-medium text-slate-700">Payment method for booking amount</legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {PAYMENT_METHODS.map(({ value, label, icon: Icon, hint }) => (
                    <label
                      key={value}
                      className={cx(
                        'flex cursor-pointer flex-col gap-2 rounded-xl border p-4 transition',
                        form.payment === value ? 'border-brand-600 bg-brand-50/50 ring-3 ring-brand-100' : 'border-slate-200 hover:border-slate-300',
                      )}
                    >
                      <span className="flex items-center justify-between">
                        <Icon className="size-5 text-brand-700" />
                        <input type="radio" name="payment" value={value} checked={form.payment === value} onChange={set('payment')} className="accent-brand-700" />
                      </span>
                      <span className="text-sm font-medium text-slate-900">{label}</span>
                      <span className="text-xs text-slate-500">{hint}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <DemoNotice>Payments are not connected in Phase 1. Confirming will not charge you or contact a payment gateway.</DemoNotice>
              <div>
                <Checkbox
                  checked={form.agree}
                  onChange={set('agree')}
                  label="I agree to the house rules, cancellation policy and PGNest booking terms."
                  description="The booking amount is adjusted against your first month's rent."
                />
                {errors.agree && <p className="mt-2 text-xs font-medium text-rose-600">{errors.agree}</p>}
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-between gap-3 border-t border-slate-100 pt-5">
            {step > 0 ? (
              <Button variant="ghost" icon={ArrowLeft} onClick={back}>
                Back
              </Button>
            ) : (
              <span />
            )}
            {step < 2 ? (
              <Button iconRight={ArrowRight} onClick={next}>
                Continue
              </Button>
            ) : (
              <Button onClick={confirm} loading={submitting}>
                Confirm booking request
              </Button>
            )}
          </div>
        </Card>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card padded={false} className="overflow-hidden">
            <PGImage hue={pg.hue} className="h-36" />
            <div className="p-5">
              <p className="font-semibold text-slate-900">{pg.name}</p>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500">
                <MapPin className="size-3.5" /> {pg.locality}, {pg.city}
              </p>
              {room && (
                <dl className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{ROOM_TYPES[room.type]}</dt>
                    <dd className="font-medium text-slate-900">{formatCurrency(room.price)}/mo</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Security deposit</dt>
                    <dd className="font-medium text-slate-900">{formatCurrency(room.deposit)}</dd>
                  </div>
                  {form.moveIn && (
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Move-in</dt>
                      <dd className="font-medium text-slate-900">{formatDate(form.moveIn)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-dashed border-slate-200 pt-3">
                    <dt className="font-medium text-slate-900">Booking amount (now)</dt>
                    <dd className="font-semibold text-brand-800">{formatCurrency(payableNow)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Due at move-in</dt>
                    <dd className="text-slate-700">{formatCurrency(dueAtMoveIn)}</dd>
                  </div>
                </dl>
              )}
            </div>
          </Card>
        </aside>
      </Container>
    </div>
  )
}

import { useState } from 'react'
import { CheckCircle2, Clock, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react'
import Container from '@/components/common/Container'
import DemoNotice from '@/components/common/DemoNotice'
import PGImage from '@/components/common/PGImage'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { Input, Select, Textarea } from '@/components/ui/Field'
import useDocumentTitle from '@/hooks/useDocumentTitle'

const CHANNELS = [
  { icon: Mail, title: 'Email us', value: 'hello@pgnest.example', hint: 'We reply within one business day' },
  { icon: Phone, title: 'Call us', value: '+91 80 4000 0000', hint: 'Mon–Sat, 9 AM – 7 PM IST' },
  { icon: MessageSquare, title: 'Owner support', value: 'owners@pgnest.example', hint: 'Listing, verification & payouts' },
  { icon: MapPin, title: 'Visit us', value: 'Koramangala, Bengaluru', hint: 'By appointment only' },
]

const TOPICS = ['Finding a PG', 'An existing booking', 'Payments & refunds', 'Listing my property', 'Partnerships', 'Something else']
const EMPTY = { name: '', email: '', phone: '', topic: TOPICS[0], message: '' }

export default function Contact() {
  useDocumentTitle('Contact')
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Please enter your name'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address'
    if (form.phone && !/^[+\d][\d\s-]{9,14}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number'
    if (form.message.trim().length < 20) next.message = 'Tell us a little more (at least 20 characters)'
    setErrors(next)
    if (Object.keys(next).length) return
    setSending(true)
    setTimeout(() => {
      setSending(false)
      setSent(true)
    }, 700)
  }

  return (
    <>
      <section className="bg-gradient-to-b from-brand-50/70 to-white">
        <Container className="py-14 text-center sm:py-20">
          <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">Contact</p>
          <h1 className="mt-3 text-4xl font-bold sm:text-5xl">We’re here to help</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">Questions about a PG, a booking or listing your property? Reach out and our team will get back to you.</p>
        </Container>
      </section>

      <Container className="pb-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CHANNELS.map(({ icon: Icon, title, value, hint }) => (
            <Card key={title} className="p-5!">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon className="size-5" />
              </span>
              <p className="mt-4 text-sm font-semibold text-slate-900">{title}</p>
              <p className="mt-1 text-sm text-brand-800">{value}</p>
              <p className="mt-1 text-xs text-slate-500">{hint}</p>
            </Card>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <Card>
            {sent ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto size-12 text-emerald-500" />
                <h2 className="mt-4 text-xl font-semibold">Thanks, {form.name.split(' ')[0]}!</h2>
                <p className="mt-2 text-slate-600">Your message about “{form.topic}” has been recorded.</p>
                <DemoNotice className="mx-auto mt-6 max-w-md text-left">Demo mode: messages are not delivered to a real inbox in Phase 1.</DemoNotice>
                <Button
                  variant="outline"
                  className="mt-6"
                  onClick={() => {
                    setForm(EMPTY)
                    setSent(false)
                  }}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4" noValidate>
                <h2 className="text-xl font-semibold">Send us a message</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Full name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" required />
                  <Input label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" required />
                  <Input label="Phone (optional)" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" />
                  <Select label="Topic" value={form.topic} onChange={set('topic')} options={TOPICS} />
                </div>
                <Textarea label="Message" rows={5} value={form.message} onChange={set('message')} error={errors.message} hint={`${form.message.length}/1000`} maxLength={1000} required />
                <Button type="submit" size="lg" icon={Send} loading={sending}>
                  Send message
                </Button>
              </form>
            )}
          </Card>

          <div className="space-y-4">
            <Card padded={false} className="overflow-hidden">
              <PGImage hue={190} variant={2} className="h-48">
                <div className="absolute inset-0 grid place-items-center">
                  <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-lg">
                    <MapPin className="size-4 text-rose-500" /> PGNest HQ, Koramangala
                  </span>
                </div>
              </PGImage>
              <div className="p-5 text-sm text-slate-600">
                <p className="font-semibold text-slate-900">PGNest Technologies (fictional)</p>
                <p className="mt-1">4th Floor, 80 Feet Road, Koramangala 4th Block, Bengaluru 560034</p>
              </div>
            </Card>
            <Card>
              <h3 className="flex items-center gap-2 font-semibold">
                <Clock className="size-4 text-brand-600" /> Support hours
              </h3>
              <dl className="mt-4 space-y-2 text-sm">
                {[
                  ['Monday – Friday', '9:00 AM – 7:00 PM'],
                  ['Saturday', '10:00 AM – 5:00 PM'],
                  ['Sunday', 'Emergency support only'],
                ].map(([day, hours]) => (
                  <div key={day} className="flex justify-between">
                    <dt className="text-slate-500">{day}</dt>
                    <dd className="font-medium text-slate-800">{hours}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          </div>
        </div>
      </Container>
    </>
  )
}

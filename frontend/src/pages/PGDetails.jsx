import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  BadgeCheck,
  Briefcase,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  GitCompareArrows,
  GraduationCap,
  MapPin,
  MessageSquare,
  Phone,
  Share2,
  ShieldCheck,
  Train,
  Trees,
  Utensils,
} from 'lucide-react'
import Container from '@/components/common/Container'
import PGImage from '@/components/common/PGImage'
import PGCard from '@/components/common/PGCard'
import RatingStars from '@/components/common/RatingStars'
import { AmenityGrid } from '@/components/common/Amenity'
import PageLoader from '@/components/common/PageLoader'
import DemoNotice from '@/components/common/DemoNotice'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Card from '@/components/ui/Card'
import Modal from '@/components/ui/Modal'
import Avatar from '@/components/ui/Avatar'
import EmptyState from '@/components/ui/EmptyState'
import { Input, Textarea } from '@/components/ui/Field'
import { cx } from '@/components/ui/cx'
import useAsync from '@/hooks/useAsync'
import useCompare from '@/hooks/useCompare'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { pgService } from '@/services/pgService'
import { PG_OWNERS } from '@/data/pgs'
import { ROOM_TYPES } from '@/data/amenities'
import { formatCurrency, formatDate, toISODate } from '@/services/format'

const NEARBY_ICONS = { work: Briefcase, transit: Train, college: GraduationCap, leisure: Trees }

function ContactOwnerModal({ open, onClose, pg, owner }) {
  const toast = useToast()
  const [form, setForm] = useState({ name: '', phone: '', message: `Hi, I'm interested in ${pg.name}. Is a visit possible this week?` })
  const [errors, setErrors] = useState({})

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Please enter your name'
    if (!/^[+\d][\d\s-]{9,14}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number'
    if (form.message.trim().length < 10) next.message = 'Message should be at least 10 characters'
    setErrors(next)
    if (Object.keys(next).length) return
    toast({ title: 'Enquiry ready', description: `Demo mode: your message to ${owner.name} was not actually sent.`, tone: 'info' })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Contact ${owner.name}`}
      description={`${owner.business} · usually replies ${owner.responseTime}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="contact-owner" icon={MessageSquare}>
            Send enquiry
          </Button>
        </>
      }
    >
      <form id="contact-owner" onSubmit={submit} className="space-y-4" noValidate>
        <DemoNotice>Enquiries are not delivered in Phase 1. This form shows the planned flow.</DemoNotice>
        <Input label="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} required />
        <Input label="Phone number" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} placeholder="+91 98765 43210" required />
        <Textarea label="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} error={errors.message} required />
      </form>
    </Modal>
  )
}

export default function PGDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { isSelected, toggle } = useCompare()
  const { data: pg, error, initialLoading } = useAsync(() => pgService.getById(id), [id])
  const { data: similar } = useAsync(() => (pg ? pgService.similar(pg) : Promise.resolve([])), [pg?.id])
  const [roomChoice, setRoomChoice] = useState(null)
  const [moveIn, setMoveIn] = useState('')
  const [contactOpen, setContactOpen] = useState(false)
  const [today] = useState(() => toISODate(new Date()))

  useDocumentTitle(pg?.name ?? 'PG details')

  if (initialLoading) return <PageLoader />
  if (error || !pg) {
    return (
      <Container className="py-20">
        <EmptyState
          icon={MapPin}
          title="We couldn't find that PG"
          description="It may have been removed or the link is incorrect."
          action={<Button to="/pgs">Browse all PGs</Button>}
        />
      </Container>
    )
  }

  const owner = PG_OWNERS[pg.ownerId]
  const selectedRoom = pg.roomTypes.find((r) => r.type === roomChoice) ?? pg.roomTypes.find((r) => r.availableBeds > 0) ?? pg.roomTypes[0]
  const compared = isSelected(pg.id)
  const avgRating = pg.reviews.reduce((s, r) => s + r.rating, 0) / pg.reviews.length

  const goBook = () => {
    const params = new URLSearchParams({ room: selectedRoom.type })
    if (moveIn) params.set('date', moveIn)
    navigate(`/book/${pg.id}?${params}`)
  }

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast({ title: 'Link copied', description: 'Share it with friends or family.' })
    } catch {
      toast({ title: 'Could not copy link', tone: 'error' })
    }
  }

  const facts = [
    { label: 'PG type', value: pg.gender },
    { label: 'Food', value: pg.meals },
    { label: 'Notice period', value: pg.noticePeriod },
    { label: 'Total beds', value: pg.totalBeds },
    { label: 'Available now', value: `${pg.availableBeds} beds` },
    { label: 'Operating since', value: pg.established },
  ]

  return (
    <div className="pb-28 lg:pb-16">
      <Container className="pt-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-slate-500">
          <Link to="/" className="hover:text-slate-800">
            Home
          </Link>
          <ChevronRight className="size-3.5" />
          <Link to="/pgs" className="hover:text-slate-800">
            Browse PGs
          </Link>
          <ChevronRight className="size-3.5" />
          <Link to={`/pgs?city=${encodeURIComponent(pg.city)}`} className="hover:text-slate-800">
            {pg.city}
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-slate-800">{pg.name}</span>
        </nav>

        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">{pg.gender}</Badge>
              {pg.verified ? (
                <Badge tone="success" icon={BadgeCheck}>
                  Verified property
                </Badge>
              ) : (
                <Badge tone="warning">Verification in progress</Badge>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">{pg.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
              <RatingStars rating={pg.rating} count={pg.reviewCount} />
              <span className="flex items-center gap-1">
                <MapPin className="size-4 text-slate-400" /> {pg.address}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant={compared ? 'secondary' : 'outline'} icon={compared ? Check : GitCompareArrows} onClick={() => toggle(pg.id)}>
              {compared ? 'In compare list' : 'Add to compare'}
            </Button>
            <Button variant="outline" icon={Share2} onClick={share}>
              Share
            </Button>
          </div>
        </div>

        <div className="mt-6 grid h-64 grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-2xl sm:h-80 lg:h-[420px]">
          <PGImage hue={pg.hue} variant={0} className="col-span-4 row-span-2 sm:col-span-2" label={`${pg.name} illustration`} />
          {[1, 2, 3, 4].map((v) => (
            <PGImage key={v} hue={(pg.hue + v * 18) % 360} variant={v} className="hidden sm:block" />
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-400">Illustrations shown. Verified property photos will be added with the media service in a later phase.</p>
      </Container>

      <Container className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-12">
          <section>
            <h2 className="text-xl font-semibold">About this PG</h2>
            <p className="mt-3 leading-relaxed text-slate-600">{pg.description}</p>
            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {facts.map((f) => (
                <div key={f.label} className="rounded-xl border border-slate-200 bg-white p-4">
                  <dt className="text-xs text-slate-500">{f.label}</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900">{f.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-xl font-semibold">Room options</h2>
              <Link to={`/pgs/${pg.id}/availability?room=${selectedRoom.type}`} className="text-sm font-medium text-brand-700 hover:underline">
                View availability calendar →
              </Link>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {pg.roomTypes.map((room) => {
                const active = selectedRoom.type === room.type
                return (
                  <button
                    key={room.type}
                    type="button"
                    onClick={() => setRoomChoice(room.type)}
                    aria-pressed={active}
                    className={cx(
                      'rounded-2xl border bg-white p-5 text-left transition',
                      active ? 'border-brand-600 ring-3 ring-brand-100' : 'border-slate-200 hover:border-slate-300',
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-900">{ROOM_TYPES[room.type]}</p>
                      {active && <Check className="size-5 text-brand-600" />}
                    </div>
                    <p className="mt-3 text-2xl font-semibold text-slate-900">
                      {formatCurrency(room.price)}
                      <span className="text-sm font-normal text-slate-500"> /month</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Deposit {formatCurrency(room.deposit)}</p>
                    <p className={cx('mt-4 text-sm font-medium', room.availableBeds > 0 ? 'text-emerald-700' : 'text-rose-600')}>
                      {room.availableBeds > 0 ? `${room.availableBeds} of ${room.totalBeds} beds available` : 'Currently full'}
                    </p>
                  </button>
                )
              })}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Amenities</h2>
            <div className="mt-4">
              <AmenityGrid amenities={pg.amenities} />
            </div>
          </section>

          <section className="grid gap-8 md:grid-cols-2">
            <div>
              <h2 className="text-xl font-semibold">House rules</h2>
              <ul className="mt-4 space-y-3">
                {pg.rules.map((rule) => (
                  <li key={rule} className="flex gap-3 text-sm text-slate-600">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-600" /> {rule}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-semibold">What’s nearby</h2>
              <ul className="mt-4 space-y-3">
                {pg.nearby.map((place) => {
                  const Icon = NEARBY_ICONS[place.kind] ?? MapPin
                  return (
                    <li key={place.label} className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-3 text-slate-700">
                        <span className="grid size-8 place-items-center rounded-lg bg-slate-100 text-slate-500">
                          <Icon className="size-4" />
                        </span>
                        {place.label}
                      </span>
                      <span className="text-slate-500">{place.distance}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>

          <section>
            <div className="flex flex-wrap items-center gap-4">
              <h2 className="text-xl font-semibold">Resident reviews</h2>
              <RatingStars rating={pg.rating} count={pg.reviewCount} showStars size="md" />
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {pg.reviews.map((review) => (
                <Card key={review.name + review.date} className="p-5!">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={review.name} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{review.name}</p>
                        <p className="text-xs text-slate-500">{formatDate(review.date)}</p>
                      </div>
                    </div>
                    <RatingStars rating={review.rating} />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{review.text}</p>
                </Card>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-400">Showing recent reviews · average of shown reviews {avgRating.toFixed(1)}</p>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <p className="text-sm text-slate-500">{ROOM_TYPES[selectedRoom.type]}</p>
            <p className="mt-1 text-3xl font-semibold text-slate-900">
              {formatCurrency(selectedRoom.price)}
              <span className="text-base font-normal text-slate-500"> /month</span>
            </p>
            <div className="mt-5 space-y-4">
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">Room type</p>
                <div className="grid gap-2">
                  {pg.roomTypes.map((room) => (
                    <label
                      key={room.type}
                      className={cx(
                        'flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition',
                        selectedRoom.type === room.type ? 'border-brand-600 bg-brand-50/60' : 'border-slate-200 hover:border-slate-300',
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <input type="radio" name="room" className="accent-brand-700" checked={selectedRoom.type === room.type} onChange={() => setRoomChoice(room.type)} />
                        {ROOM_TYPES[room.type]}
                      </span>
                      <span className="font-medium text-slate-900">{formatCurrency(room.price)}</span>
                    </label>
                  ))}
                </div>
              </div>
              <Input label="Preferred move-in date" type="date" min={today} value={moveIn} onChange={(e) => setMoveIn(e.target.value)} icon={CalendarDays} />
              <Button size="lg" className="w-full" onClick={goBook} disabled={selectedRoom.availableBeds === 0}>
                {selectedRoom.availableBeds === 0 ? 'No beds available' : 'Book now'}
              </Button>
              <Button to={`/pgs/${pg.id}/availability?room=${selectedRoom.type}`} variant="outline" className="w-full" icon={CalendarDays}>
                Check availability
              </Button>
            </div>
            <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <li className="flex items-center gap-2">
                <Utensils className="size-3.5" /> {pg.meals}
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-3.5" /> Notice period: {pg.noticePeriod}
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-3.5" /> Security deposit: {formatCurrency(selectedRoom.deposit)} (refundable)
              </li>
            </ul>
          </Card>

          {owner && (
            <Card>
              <div className="flex items-center gap-3">
                <Avatar name={owner.name} />
                <div>
                  <p className="flex items-center gap-1 font-semibold text-slate-900">
                    {owner.name} {owner.verified && <BadgeCheck className="size-4 text-brand-600" aria-label="Verified owner" />}
                  </p>
                  <p className="text-xs text-slate-500">
                    {owner.business} · on PGNest since {owner.since}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600">Usually replies {owner.responseTime}.</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button variant="secondary" icon={MessageSquare} onClick={() => setContactOpen(true)}>
                  Message
                </Button>
                <Button variant="outline" icon={Phone} onClick={() => toast({ title: owner.phone, description: 'Full number is shared after a booking request.', tone: 'info' })}>
                  Call
                </Button>
              </div>
            </Card>
          )}
        </aside>
      </Container>

      {similar?.length > 0 && (
        <Container className="mt-16">
          <h2 className="text-xl font-semibold">Similar PGs you may like</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((p, i) => (
              <PGCard key={p.id} pg={p} index={i + 1} />
            ))}
          </div>
        </Container>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">{ROOM_TYPES[selectedRoom.type]}</p>
            <p className="font-semibold text-slate-900">{formatCurrency(selectedRoom.price)}/mo</p>
          </div>
          <Button onClick={goBook} disabled={selectedRoom.availableBeds === 0}>
            Book now
          </Button>
        </div>
      </div>

      {owner && contactOpen && <ContactOwnerModal open onClose={() => setContactOpen(false)} pg={pg} owner={owner} />}
    </div>
  )
}

import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, CalendarCheck, Info } from 'lucide-react'
import Container from '@/components/common/Container'
import AvailabilityCalendar from '@/components/common/AvailabilityCalendar'
import PGImage from '@/components/common/PGImage'
import RatingStars from '@/components/common/RatingStars'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'
import { Select } from '@/components/ui/Field'
import { cx } from '@/components/ui/cx'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { pgService } from '@/services/pgService'
import { buildMonthAvailability } from '@/services/availabilityService'
import { ROOM_TYPES } from '@/data/amenities'
import { formatCurrency, formatDate } from '@/services/format'

export default function Availability() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedDate, setSelectedDate] = useState('')
  const pg = pgService.lookup(id)

  useDocumentTitle(pg ? `Availability · ${pg.name}` : 'Availability')

  if (!pg) {
    return (
      <Container className="py-20">
        <EmptyState title="PG not found" description="Pick a property to see its availability." action={<Button to="/pgs">Browse PGs</Button>} />
      </Container>
    )
  }

  const requested = searchParams.get('room')
  const roomType = pg.roomTypes.some((r) => r.type === requested) ? requested : pg.roomTypes[0].type
  const room = pg.roomTypes.find((r) => r.type === roomType)

  // Look up the per-type availability for the chosen date from the same generator the calendar uses.
  const dayInfo = selectedDate
    ? buildMonthAvailability(pg.id, Number(selectedDate.slice(0, 4)), Number(selectedDate.slice(5, 7)) - 1).find((d) => d.date === selectedDate)
    : null

  const setRoom = (type) => {
    setSelectedDate('')
    setSearchParams({ room: type }, { replace: true })
  }

  return (
    <div className="pb-16">
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-8">
          <Link to={`/pgs/${pg.id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800">
            <ArrowLeft className="size-4" /> Back to {pg.name}
          </Link>
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-2xl font-semibold sm:text-3xl">Room availability calendar</h1>
              <p className="mt-1 text-slate-500">See how many beds are free on each date and choose your move-in day.</p>
            </div>
            <Select
              aria-label="Choose PG"
              value={pg.id}
              onChange={(e) => {
                setSelectedDate('')
                navigate(`/pgs/${e.target.value}/availability`)
              }}
              options={pgService.all().map((p) => ({ value: p.id, label: `${p.name} · ${p.city}` }))}
              className="md:w-80"
            />
          </div>
        </Container>
      </section>

      <Container className="grid gap-8 py-8 lg:grid-cols-[1fr_340px]">
        <Card>
          <div className="mb-6 flex flex-wrap gap-2" role="radiogroup" aria-label="Room type">
            {pg.roomTypes.map((r) => (
              <button
                key={r.type}
                type="button"
                role="radio"
                aria-checked={roomType === r.type}
                onClick={() => setRoom(r.type)}
                className={cx(
                  'rounded-xl border px-4 py-2 text-left text-sm transition',
                  roomType === r.type ? 'border-brand-600 bg-brand-50 text-brand-900' : 'border-slate-200 text-slate-600 hover:border-slate-300',
                )}
              >
                <span className="block font-medium">{ROOM_TYPES[r.type]}</span>
                <span className="text-xs text-slate-500">{formatCurrency(r.price)}/mo</span>
              </button>
            ))}
          </div>
          <AvailabilityCalendar key={`${pg.id}-${roomType}`} pgId={pg.id} roomType={roomType} selectedDate={selectedDate} onSelect={setSelectedDate} />
        </Card>

        <aside className="space-y-4">
          <Card padded={false} className="overflow-hidden">
            <PGImage hue={pg.hue} className="h-32" />
            <div className="p-5">
              <p className="font-semibold text-slate-900">{pg.name}</p>
              <p className="text-sm text-slate-500">
                {pg.locality}, {pg.city}
              </p>
              <RatingStars rating={pg.rating} count={pg.reviewCount} className="mt-2" />
            </div>
          </Card>

          <Card>
            <h2 className="text-base font-semibold">Your selection</h2>
            {selectedDate && dayInfo ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-3 rounded-xl bg-brand-50 p-3">
                  <CalendarCheck className="size-5 text-brand-700" />
                  <div>
                    <p className="text-sm font-semibold text-brand-900">{formatDate(selectedDate, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                    <p className="text-xs text-brand-800">Move-in date</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm">
                  {pg.roomTypes.map((r) => (
                    <li key={r.type} className={cx('flex justify-between', r.type === roomType ? 'font-medium text-slate-900' : 'text-slate-500')}>
                      <span>{ROOM_TYPES[r.type]}</span>
                      <span>{dayInfo.byType[r.type] ?? 0} beds free</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-slate-100 pt-4 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Monthly rent</span>
                    <span className="font-medium text-slate-900">{formatCurrency(room.price)}</span>
                  </div>
                  <div className="mt-1 flex justify-between text-slate-600">
                    <span>Security deposit</span>
                    <span className="font-medium text-slate-900">{formatCurrency(room.deposit)}</span>
                  </div>
                </div>
                <Button className="w-full" to={`/book/${pg.id}?room=${roomType}&date=${selectedDate}`}>
                  Continue to booking
                </Button>
              </div>
            ) : (
              <p className="mt-3 flex gap-2 text-sm text-slate-500">
                <Info className="mt-0.5 size-4 shrink-0" />
                Select an available date on the calendar to see bed counts and continue to booking.
              </p>
            )}
          </Card>
        </aside>
      </Container>
    </div>
  )
}

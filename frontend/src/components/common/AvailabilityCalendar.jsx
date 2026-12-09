import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import { cx } from '@/components/ui/cx'
import useAsync from '@/hooks/useAsync'
import { availabilityService } from '@/services/availabilityService'
import { toISODate } from '@/services/format'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS_AHEAD = 5

function levelFor(count) {
  if (count === null || count === undefined) return 'past'
  if (count === 0) return 'full'
  if (count <= 2) return 'limited'
  return 'open'
}

const LEVEL_STYLES = {
  open: 'bg-emerald-50 text-emerald-800 ring-emerald-200 hover:bg-emerald-100',
  limited: 'bg-amber-50 text-amber-800 ring-amber-200 hover:bg-amber-100',
  full: 'bg-rose-50 text-rose-400 ring-rose-100 line-through',
  past: 'bg-transparent text-slate-300 ring-transparent',
}

/**
 * Month view of bed availability for one PG and room type.
 * `onSelect(dateString)` fires when a bookable date is clicked.
 */
export default function AvailabilityCalendar({ pgId, roomType, selectedDate, onSelect }) {
  const [today] = useState(() => new Date())
  const [cursor, setCursor] = useState(() => ({ year: today.getFullYear(), month: today.getMonth() }))
  const { data, initialLoading, loading } = useAsync(
    () => availabilityService.getMonth(pgId, cursor.year, cursor.month),
    [pgId, cursor.year, cursor.month],
  )

  const monthIndex = (cursor.year - today.getFullYear()) * 12 + cursor.month - today.getMonth()
  const move = (delta) =>
    setCursor(({ year, month }) => {
      const date = new Date(year, month + delta, 1)
      return { year: date.getFullYear(), month: date.getMonth() }
    })

  const firstWeekday = (new Date(cursor.year, cursor.month, 1).getDay() + 6) % 7
  const title = new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
  const todayKey = toISODate(today)

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-2">
        <Button variant="outline" size="icon-sm" onClick={() => move(-1)} disabled={monthIndex <= 0} aria-label="Previous month">
          <ChevronLeft className="size-4" />
        </Button>
        <p className="text-base font-semibold text-slate-900" aria-live="polite">
          {title}
        </p>
        <Button variant="outline" size="icon-sm" onClick={() => move(1)} disabled={monthIndex >= MONTHS_AHEAD} aria-label="Next month">
          <ChevronRight className="size-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500 sm:gap-2">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">
            <span className="sm:hidden">{d[0]}</span>
            <span className="hidden sm:inline">{d}</span>
          </div>
        ))}
      </div>

      {initialLoading ? (
        <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-2">
          {Array.from({ length: 35 }, (_, i) => (
            <Skeleton key={i} className="aspect-square rounded-lg sm:aspect-[5/4]" />
          ))}
        </div>
      ) : (
        <div className={cx('mt-1 grid grid-cols-7 gap-1 transition-opacity sm:gap-2', loading && 'opacity-50')}>
          {Array.from({ length: firstWeekday }, (_, i) => (
            <div key={`blank-${i}`} />
          ))}
          {data?.days.map((day) => {
            const count = day.byType[roomType]
            const level = levelFor(count)
            const bookable = level === 'open' || level === 'limited'
            const selected = selectedDate === day.date
            return (
              <button
                key={day.date}
                type="button"
                disabled={!bookable}
                onClick={() => onSelect?.(day.date)}
                aria-pressed={selected}
                aria-label={`${day.date}: ${count === null ? 'past date' : `${count} beds available`}`}
                className={cx(
                  'flex aspect-square flex-col items-center justify-center rounded-lg text-sm ring-1 transition sm:aspect-[5/4]',
                  LEVEL_STYLES[level],
                  selected && 'bg-brand-700! text-white! ring-brand-700!',
                  day.date === todayKey && !selected && 'ring-2 ring-brand-500',
                  !bookable && 'cursor-not-allowed',
                )}
              >
                <span className="font-semibold">{Number(day.date.slice(8))}</span>
                {count !== null && count !== undefined && (
                  <span className={cx('hidden text-[11px] sm:block', selected ? 'text-white/80' : 'opacity-75')}>
                    {count === 0 ? 'Full' : `${count} bed${count === 1 ? '' : 's'}`}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded bg-emerald-100 ring-1 ring-emerald-300" /> 3+ beds
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded bg-amber-100 ring-1 ring-amber-300" /> 1–2 beds
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded bg-rose-100 ring-1 ring-rose-200" /> Fully booked
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded bg-brand-700" /> Selected
        </span>
      </div>
    </div>
  )
}

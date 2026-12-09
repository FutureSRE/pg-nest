import { Link } from 'react-router'
import { Check, GitCompareArrows, Minus, Plus, Trophy, X } from 'lucide-react'
import Container from '@/components/common/Container'
import PGImage from '@/components/common/PGImage'
import RatingStars from '@/components/common/RatingStars'
import PageLoader from '@/components/common/PageLoader'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import EmptyState from '@/components/ui/EmptyState'
import { cx } from '@/components/ui/cx'
import useAsync from '@/hooks/useAsync'
import useCompare from '@/hooks/useCompare'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { pgService } from '@/services/pgService'
import { AMENITIES, ROOM_TYPES } from '@/data/amenities'
import { MAX_COMPARE } from '@/context/CompareContext'
import { formatCurrency } from '@/services/format'

function AddPGSelect({ exclude, onAdd }) {
  const options = pgService.all().filter((pg) => !exclude.includes(pg.id))
  return (
    <label className="block">
      <span className="sr-only">Add a PG to compare</span>
      <select
        value=""
        onChange={(e) => e.target.value && onAdd(e.target.value)}
        className="h-10 w-full cursor-pointer rounded-lg border border-dashed border-brand-300 bg-brand-50/50 px-3 text-sm font-medium text-brand-800 focus:ring-3 focus:ring-brand-100 focus:outline-none"
      >
        <option value="">+ Add a PG to compare</option>
        {options.map((pg) => (
          <option key={pg.id} value={pg.id}>
            {pg.name} · {pg.locality}, {pg.city}
          </option>
        ))}
      </select>
    </label>
  )
}

function Bool({ value }) {
  return value ? (
    <Check className="mx-auto size-5 text-emerald-600" aria-label="Yes" />
  ) : (
    <Minus className="mx-auto size-5 text-slate-300" aria-label="No" />
  )
}

export default function ComparePGs() {
  useDocumentTitle('Compare PGs')
  const { ids, remove, add, clear } = useCompare()
  const { data: pgs, initialLoading } = useAsync(() => pgService.getMany(ids), [ids])

  if (initialLoading) return <PageLoader />

  const list = (pgs ?? []).filter((pg) => ids.includes(pg.id))

  if (list.length === 0) {
    return (
      <Container className="py-20">
        <EmptyState
          icon={GitCompareArrows}
          title="Your compare list is empty"
          description={`Add up to ${MAX_COMPARE} PGs from the browse page to see prices, rooms and amenities side by side.`}
          action={
            <div className="flex flex-col items-center gap-3 sm:w-80">
              <Button to="/pgs" className="w-full">
                Browse PGs
              </Button>
              <AddPGSelect exclude={ids} onAdd={add} />
            </div>
          }
        />
      </Container>
    )
  }

  const lowestPrice = Math.min(...list.map((p) => p.priceFrom))
  const mostBeds = Math.max(...list.map((p) => p.availableBeds))
  const bestRating = Math.max(...list.map((p) => p.rating))
  const allAmenities = Object.keys(AMENITIES).filter((a) => list.some((p) => p.amenities.includes(a)))

  const rows = [
    { label: 'Rating', render: (p) => <RatingStars rating={p.rating} count={p.reviewCount} />, best: (p) => p.rating === bestRating && list.length > 1 },
    { label: 'Location', render: (p) => `${p.locality}, ${p.city}` },
    { label: 'PG type', render: (p) => p.gender },
    { label: 'Starting rent', render: (p) => <span className="font-semibold text-slate-900">{formatCurrency(p.priceFrom)}/mo</span>, best: (p) => p.priceFrom === lowestPrice && list.length > 1 },
    { label: 'Deposit from', render: (p) => formatCurrency(p.depositFrom) },
    ...Object.keys(ROOM_TYPES).map((type) => ({
      label: ROOM_TYPES[type],
      render: (p) => {
        const room = p.roomTypes.find((r) => r.type === type)
        return room ? (
          <span>
            {formatCurrency(room.price)} <span className="text-xs text-slate-500">({room.availableBeds} free)</span>
          </span>
        ) : (
          <span className="text-slate-400">Not offered</span>
        )
      },
    })),
    { label: 'Beds available', render: (p) => p.availableBeds, best: (p) => p.availableBeds === mostBeds && list.length > 1 },
    { label: 'Meals', render: (p) => p.meals },
    { label: 'Notice period', render: (p) => p.noticePeriod },
    { label: 'Verified', render: (p) => <Bool value={p.verified} />, center: true },
  ]

  const colClass = 'w-64 min-w-56 px-4 py-3.5 align-middle'

  return (
    <div className="pb-16">
      <section className="border-b border-slate-200 bg-white">
        <Container className="flex flex-col gap-4 py-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold sm:text-3xl">Compare PGs</h1>
            <p className="mt-1 text-slate-500">
              Comparing {list.length} of {MAX_COMPARE} PGs. Highlights mark the best value in each row.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={clear}>
              Clear all
            </Button>
            <Button to="/pgs" variant="outline" icon={Plus}>
              Add more
            </Button>
          </div>
        </Container>
      </section>

      <Container className="py-8">
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm scrollbar-thin">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="align-top">
                <th scope="col" className="sticky left-0 z-10 w-44 min-w-36 bg-white px-4 py-4 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Property
                </th>
                {list.map((pg, i) => (
                  <th key={pg.id} scope="col" className={cx(colClass, 'text-left font-normal')}>
                    <div className="relative overflow-hidden rounded-xl">
                      <PGImage hue={pg.hue} variant={i} className="aspect-[16/10]" />
                      <button
                        type="button"
                        onClick={() => remove(pg.id)}
                        className="absolute top-2 right-2 rounded-full bg-white/90 p-1 text-slate-600 shadow hover:bg-white hover:text-rose-600"
                        aria-label={`Remove ${pg.name}`}
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                    <Link to={`/pgs/${pg.id}`} className="mt-3 block text-base font-semibold text-slate-900 hover:text-brand-700">
                      {pg.name}
                    </Link>
                    <div className="mt-3 flex gap-2">
                      <Button to={`/book/${pg.id}`} size="sm" className="flex-1">
                        Book
                      </Button>
                      <Button to={`/pgs/${pg.id}`} size="sm" variant="outline" className="flex-1">
                        Details
                      </Button>
                    </div>
                  </th>
                ))}
                {list.length < MAX_COMPARE && (
                  <th scope="col" className={cx(colClass, 'font-normal')}>
                    <div className="flex aspect-[16/10] items-center justify-center rounded-xl border-2 border-dashed border-slate-200 text-slate-400">
                      <Plus className="size-6" />
                    </div>
                    <div className="mt-3">
                      <AddPGSelect exclude={ids} onAdd={add} />
                    </div>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="sticky left-0 z-10 bg-white px-4 py-3.5 text-left font-medium text-slate-600">
                    {row.label}
                  </th>
                  {list.map((pg) => {
                    const best = row.best?.(pg)
                    return (
                      <td key={pg.id} className={cx(colClass, row.center && 'text-center', best && 'bg-emerald-50/60')}>
                        <div className={cx('flex items-center gap-2', row.center && 'justify-center')}>
                          {row.render(pg)}
                          {best && (
                            <Badge tone="success" icon={Trophy} className="ml-auto">
                              Best
                            </Badge>
                          )}
                        </div>
                      </td>
                    )
                  })}
                  {list.length < MAX_COMPARE && <td className={colClass} />}
                </tr>
              ))}
              <tr className="bg-slate-50">
                <th scope="row" colSpan={list.length + 2} className="px-4 py-2.5 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Amenities
                </th>
              </tr>
              {allAmenities.map((a) => (
                <tr key={a}>
                  <th scope="row" className="sticky left-0 z-10 bg-white px-4 py-3 text-left font-normal text-slate-600">
                    {AMENITIES[a]}
                  </th>
                  {list.map((pg) => (
                    <td key={pg.id} className={cx(colClass, 'py-3 text-center')}>
                      <Bool value={pg.amenities.includes(a)} />
                    </td>
                  ))}
                  {list.length < MAX_COMPARE && <td className={colClass} />}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </div>
  )
}

import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Loader2, Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import Container from '@/components/common/Container'
import PGCard from '@/components/common/PGCard'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Skeleton from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { Checkbox, Select, Toggle } from '@/components/ui/Field'
import { cx } from '@/components/ui/cx'
import useAsync from '@/hooks/useAsync'
import useDebounce from '@/hooks/useDebounce'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { DEFAULT_FILTERS, SORT_OPTIONS, pgService } from '@/services/pgService'
import { AMENITIES, GENDER_OPTIONS, ROOM_TYPES } from '@/data/amenities'
import { CITY_NAMES } from '@/data/cities'
import { formatCurrency } from '@/services/format'

const PRICE_MIN = 5000
const PRICE_MAX = DEFAULT_FILTERS.maxPrice

function parseFilters(params) {
  return {
    q: params.get('q') ?? '',
    city: params.get('city') ?? '',
    gender: params.get('gender') ?? '',
    maxPrice: Number(params.get('maxPrice')) || PRICE_MAX,
    roomType: params.get('roomType') ?? '',
    amenities: params.get('amenities')?.split(',').filter(Boolean) ?? [],
    foodIncluded: params.get('food') === '1',
    verifiedOnly: params.get('verified') === '1',
    availableOnly: params.get('available') === '1',
    sort: params.get('sort') ?? 'recommended',
  }
}

function toParams(f) {
  const p = new URLSearchParams()
  if (f.q) p.set('q', f.q)
  if (f.city) p.set('city', f.city)
  if (f.gender) p.set('gender', f.gender)
  if (f.maxPrice < PRICE_MAX) p.set('maxPrice', String(f.maxPrice))
  if (f.roomType) p.set('roomType', f.roomType)
  if (f.amenities.length) p.set('amenities', f.amenities.join(','))
  if (f.foodIncluded) p.set('food', '1')
  if (f.verifiedOnly) p.set('verified', '1')
  if (f.availableOnly) p.set('available', '1')
  if (f.sort !== 'recommended') p.set('sort', f.sort)
  return p
}

function PillGroup({ options, value, onChange, label }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-slate-700">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            aria-pressed={value === o.value}
            className={cx(
              'rounded-full border px-3 py-1.5 text-sm transition',
              value === o.value ? 'border-brand-600 bg-brand-50 font-medium text-brand-800' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300',
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function FiltersPanel({ filters, update, reset }) {
  const toggleAmenity = (key) =>
    update({ amenities: filters.amenities.includes(key) ? filters.amenities.filter((a) => a !== key) : [...filters.amenities, key] })

  return (
    <div className="space-y-6">
      <Select label="City" value={filters.city} onChange={(e) => update({ city: e.target.value })} placeholder="All cities" options={CITY_NAMES} />

      <PillGroup
        label="PG type"
        value={filters.gender}
        onChange={(gender) => update({ gender })}
        options={[{ value: '', label: 'Any' }, ...GENDER_OPTIONS.map((g) => ({ value: g, label: g }))]}
      />

      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <label htmlFor="budget" className="font-medium text-slate-700">
            Monthly budget
          </label>
          <span className="font-medium text-brand-800">Up to {formatCurrency(filters.maxPrice)}</span>
        </div>
        <input
          id="budget"
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={500}
          value={filters.maxPrice}
          onChange={(e) => update({ maxPrice: Number(e.target.value) })}
          className="w-full cursor-pointer accent-brand-700"
        />
        <div className="mt-1 flex justify-between text-xs text-slate-400">
          <span>{formatCurrency(PRICE_MIN)}</span>
          <span>{formatCurrency(PRICE_MAX)}+</span>
        </div>
      </div>

      <PillGroup
        label="Room type"
        value={filters.roomType}
        onChange={(roomType) => update({ roomType })}
        options={[{ value: '', label: 'Any' }, ...Object.entries(ROOM_TYPES).map(([value, label]) => ({ value, label: label.replace(' room', '') }))]}
      />

      <fieldset>
        <legend className="mb-3 text-sm font-medium text-slate-700">Amenities</legend>
        <div className="grid grid-cols-1 gap-2.5">
          {Object.entries(AMENITIES).map(([key, label]) => (
            <Checkbox key={key} label={label} checked={filters.amenities.includes(key)} onChange={() => toggleAmenity(key)} />
          ))}
        </div>
      </fieldset>

      <div className="space-y-4 border-t border-slate-100 pt-5">
        <Toggle label="Food included" checked={filters.foodIncluded} onChange={(v) => update({ foodIncluded: v })} />
        <Toggle label="Verified PGs only" checked={filters.verifiedOnly} onChange={(v) => update({ verifiedOnly: v })} />
        <Toggle label="Beds available now" checked={filters.availableOnly} onChange={(v) => update({ availableOnly: v })} />
      </div>

      <Button variant="outline" className="w-full" onClick={reset}>
        Reset all filters
      </Button>
    </div>
  )
}

export default function BrowsePGs() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const filters = parseFilters(searchParams)
  const debouncedQuery = useDebounce(searchParams.toString(), 250)
  const { data: results, initialLoading, loading } = useAsync(
    () => pgService.list(parseFilters(new URLSearchParams(debouncedQuery))),
    [debouncedQuery],
  )

  useDocumentTitle(filters.city ? `PGs in ${filters.city}` : 'Browse PGs')

  const update = (patch) => setSearchParams(toParams({ ...filters, ...patch }), { replace: true })
  const reset = () => setSearchParams(new URLSearchParams(), { replace: true })

  const chips = [
    filters.city && { label: filters.city, clear: { city: '' } },
    filters.gender && { label: filters.gender, clear: { gender: '' } },
    filters.maxPrice < PRICE_MAX && { label: `≤ ${formatCurrency(filters.maxPrice)}`, clear: { maxPrice: PRICE_MAX } },
    filters.roomType && { label: ROOM_TYPES[filters.roomType], clear: { roomType: '' } },
    ...filters.amenities.map((a) => ({ label: AMENITIES[a], clear: { amenities: filters.amenities.filter((x) => x !== a) } })),
    filters.foodIncluded && { label: 'Food included', clear: { foodIncluded: false } },
    filters.verifiedOnly && { label: 'Verified', clear: { verifiedOnly: false } },
    filters.availableOnly && { label: 'Available now', clear: { availableOnly: false } },
  ].filter(Boolean)

  return (
    <div className="pb-24">
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-8">
          <h1 className="text-2xl font-semibold sm:text-3xl">{filters.city ? `PGs in ${filters.city}` : 'Browse PGs'}</h1>
          <p className="mt-1 text-slate-500">Verified paying-guest homes with transparent pricing and live availability.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">Search by PG name, locality or city</span>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={filters.q}
                onChange={(e) => update({ q: e.target.value })}
                placeholder="Search by PG name, locality or city"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white pr-4 pl-10 text-sm shadow-xs focus:border-brand-500 focus:ring-3 focus:ring-brand-100 focus:outline-none"
              />
            </label>
            <div className="flex gap-3">
              <Button variant="outline" icon={SlidersHorizontal} className="h-11 lg:hidden" onClick={() => setDrawerOpen(true)}>
                Filters{chips.length ? ` (${chips.length})` : ''}
              </Button>
              <Select
                value={filters.sort}
                onChange={(e) => update({ sort: e.target.value })}
                options={SORT_OPTIONS}
                className="flex-1 sm:w-56 sm:flex-none"
                selectClassName="h-11 rounded-xl"
                aria-label="Sort results"
              />
            </div>
          </div>
        </Container>
      </section>

      <Container className="grid gap-8 py-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 scrollbar-thin">
            <h2 className="mb-5 text-base font-semibold">Filters</h2>
            <FiltersPanel filters={filters} update={update} reset={reset} />
          </div>
        </aside>

        <div>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <p className="mr-2 flex items-center gap-2 text-sm text-slate-600">
              {loading && !initialLoading && <Loader2 className="size-4 animate-spin text-brand-600" />}
              <span>
                <span className="font-semibold text-slate-900">{results?.length ?? '–'}</span> PGs found
              </span>
            </p>
            {chips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => update(chip.clear)}
                className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-1 pr-2 pl-3 text-xs font-medium text-brand-800 ring-1 ring-brand-200 hover:bg-brand-100"
              >
                {chip.label}
                <X className="size-3.5" />
              </button>
            ))}
            {chips.length > 0 && (
              <button type="button" onClick={reset} className="text-xs font-medium text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline">
                Clear all
              </button>
            )}
          </div>

          {initialLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-[380px] rounded-2xl" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white">
              <EmptyState
                icon={SearchX}
                title="No PGs match your filters"
                description="Try widening your budget, removing some amenities or searching another city."
                action={<Button onClick={reset}>Reset filters</Button>}
              />
            </div>
          ) : (
            <div className={cx('grid gap-6 transition-opacity sm:grid-cols-2 xl:grid-cols-3', loading && 'opacity-60')}>
              {results.map((pg, i) => (
                <PGCard key={pg.id} pg={pg} index={i} />
              ))}
            </div>
          )}
        </div>
      </Container>

      <Modal
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Filters"
        variant="drawer"
        footer={
          <Button className="w-full" onClick={() => setDrawerOpen(false)}>
            Show {results?.length ?? ''} results
          </Button>
        }
      >
        <FiltersPanel filters={filters} update={update} reset={reset} />
      </Modal>
    </div>
  )
}

import { Link } from 'react-router'
import { BadgeCheck, Check, GitCompareArrows, MapPin } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { cx } from '@/components/ui/cx'
import PGImage from './PGImage'
import RatingStars from './RatingStars'
import { AmenityChips } from './Amenity'
import useCompare from '@/hooks/useCompare'
import { formatCurrency } from '@/services/format'

export default function PGCard({ pg, index = 0 }) {
  const { isSelected, toggle } = useCompare()
  const selected = isSelected(pg.id)

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.03] transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/[0.06]">
      <div className="relative">
        <Link to={`/pgs/${pg.id}`} tabIndex={-1} aria-hidden="true">
          <PGImage hue={pg.hue} variant={index} className="aspect-[16/10] transition duration-500 group-hover:scale-[1.02]" />
        </Link>
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <Badge tone="light">{pg.gender}</Badge>
            {pg.verified && (
              <Badge tone="dark" icon={BadgeCheck}>
                Verified
              </Badge>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => toggle(pg.id)}
          aria-pressed={selected}
          className={cx(
            'absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium shadow-sm ring-1 backdrop-blur transition',
            selected ? 'bg-brand-700 text-white ring-brand-700' : 'bg-white/90 text-slate-700 ring-white/50 hover:bg-white',
          )}
        >
          {selected ? <Check className="size-3.5" /> : <GitCompareArrows className="size-3.5" />}
          {selected ? 'Added' : 'Compare'}
        </button>
        <div className="absolute bottom-3 left-3">
          <Badge tone={pg.availableBeds > 0 ? 'light' : 'dark'} dot>
            {pg.availableBeds > 0 ? `${pg.availableBeds} beds available` : 'Fully occupied'}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900">
            <Link to={`/pgs/${pg.id}`} className="hover:text-brand-700">
              {pg.name}
            </Link>
          </h3>
          <RatingStars rating={pg.rating} className="shrink-0" />
        </div>
        <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
          <MapPin className="size-3.5 shrink-0" />
          {pg.locality}, {pg.city}
        </p>
        <div className="mt-4">
          <AmenityChips amenities={pg.amenities} />
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-xs text-slate-500">Starts from</p>
            <p className="text-lg font-semibold text-slate-900">
              {formatCurrency(pg.priceFrom)}
              <span className="text-sm font-normal text-slate-500"> /month</span>
            </p>
          </div>
          <Link
            to={`/pgs/${pg.id}`}
            className="rounded-lg bg-brand-50 px-3 py-2 text-sm font-medium text-brand-800 transition hover:bg-brand-100"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  )
}

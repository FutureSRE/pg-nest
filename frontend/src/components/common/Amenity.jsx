import {
  BookOpen,
  Car,
  Cctv,
  Droplets,
  Dumbbell,
  Snowflake,
  Sparkles,
  Tv,
  Utensils,
  WashingMachine,
  Wifi,
  Zap,
} from 'lucide-react'
import { AMENITIES } from '@/data/amenities'
import { cx } from '@/components/ui/cx'

const AMENITY_ICONS = {
  wifi: Wifi,
  meals: Utensils,
  laundry: WashingMachine,
  ac: Snowflake,
  housekeeping: Sparkles,
  parking: Car,
  gym: Dumbbell,
  cctv: Cctv,
  powerBackup: Zap,
  hotWater: Droplets,
  lounge: Tv,
  study: BookOpen,
}

export function AmenityIcon({ amenity, className }) {
  const Icon = AMENITY_ICONS[amenity] ?? Sparkles
  return <Icon className={cx('size-4', className)} aria-hidden="true" />
}

export function AmenityChips({ amenities, limit = 4 }) {
  const shown = amenities.slice(0, limit)
  const rest = amenities.length - shown.length
  return (
    <ul className="flex flex-wrap items-center gap-1.5">
      {shown.map((a) => (
        <li key={a} title={AMENITIES[a]} className="grid size-7 place-items-center rounded-lg bg-slate-100 text-slate-600">
          <AmenityIcon amenity={a} className="size-3.5" />
          <span className="sr-only">{AMENITIES[a]}</span>
        </li>
      ))}
      {rest > 0 && <li className="px-1 text-xs font-medium text-slate-500">+{rest} more</li>}
    </ul>
  )
}

export function AmenityGrid({ amenities }) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {amenities.map((a) => (
        <li key={a} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700">
          <span className="grid size-8 place-items-center rounded-lg bg-brand-50 text-brand-700">
            <AmenityIcon amenity={a} />
          </span>
          {AMENITIES[a]}
        </li>
      ))}
    </ul>
  )
}

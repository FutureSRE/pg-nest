import { Star } from 'lucide-react'
import { cx } from '@/components/ui/cx'

export default function RatingStars({ rating, count, size = 'sm', showStars = false, className }) {
  const iconSize = size === 'sm' ? 'size-3.5' : 'size-4.5'
  return (
    <span className={cx('inline-flex items-center gap-1', size === 'sm' ? 'text-sm' : 'text-base', className)}>
      {showStars ? (
        <span className="flex" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star key={i} className={cx(iconSize, i <= Math.round(rating) ? 'fill-accent-300 text-accent-300' : 'fill-slate-200 text-slate-200')} />
          ))}
        </span>
      ) : (
        <Star className={cx(iconSize, 'fill-accent-300 text-accent-300')} aria-hidden="true" />
      )}
      <span className="font-semibold text-slate-900">{rating?.toFixed(1)}</span>
      {count !== undefined && <span className="text-slate-500">({count})</span>}
      <span className="sr-only">out of 5</span>
    </span>
  )
}

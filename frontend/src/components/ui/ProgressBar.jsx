import { cx } from './cx'

const TONES = { brand: 'bg-brand-500', success: 'bg-emerald-500', warning: 'bg-amber-500', danger: 'bg-rose-500' }

export default function ProgressBar({ value, tone, className, label }) {
  const pct = Math.max(0, Math.min(100, value))
  const autoTone = tone ?? (pct >= 85 ? 'success' : pct >= 60 ? 'brand' : 'warning')
  return (
    <div className={className}>
      <div
        className="h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div className={cx('h-full rounded-full transition-all duration-500', TONES[autoTone])} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

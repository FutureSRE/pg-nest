import { TrendingDown, TrendingUp } from 'lucide-react'
import { cx } from './cx'

const ICON_TONES = {
  brand: 'bg-brand-50 text-brand-700',
  success: 'bg-emerald-50 text-emerald-600',
  warning: 'bg-amber-50 text-amber-600',
  danger: 'bg-rose-50 text-rose-600',
  info: 'bg-sky-50 text-sky-600',
  purple: 'bg-violet-50 text-violet-600',
}

/** trend = { value: '+4.2%', direction: 'up' | 'down', positive?: boolean } */
export default function StatCard({ label, value, icon: Icon, tone = 'brand', trend, hint, className }) {
  const positive = trend?.positive ?? trend?.direction === 'up'
  return (
    <div className={cx('min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5 shadow-slate-900/[0.03]', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {Icon && (
          <span className={cx('hidden size-9 shrink-0 place-items-center rounded-xl sm:grid', ICON_TONES[tone])}>
            <Icon className="size-[18px]" />
          </span>
        )}
      </div>
      <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-2xl">{value}</p>
      {(trend || hint) && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          {trend && (
            <span className={cx('inline-flex items-center gap-1 font-medium', positive ? 'text-emerald-600' : 'text-rose-600')}>
              {trend.direction === 'down' ? <TrendingDown className="size-3.5" /> : <TrendingUp className="size-3.5" />}
              {trend.value}
            </span>
          )}
          {hint && <span className="text-slate-500">{hint}</span>}
        </div>
      )}
    </div>
  )
}

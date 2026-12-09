import { cx } from './cx'

/** Segmented tabs. `tabs` = [{ value, label, count? }] */
export default function Tabs({ tabs, value, onChange, className, variant = 'pill' }) {
  return (
    <div className={cx('no-scrollbar -mx-1 overflow-x-auto px-1', className)}>
      <div
        role="tablist"
        className={cx(
          'inline-flex min-w-max gap-1',
          variant === 'pill' ? 'rounded-xl bg-slate-100 p-1' : 'border-b border-slate-200',
        )}
      >
        {tabs.map((tab) => {
          const active = tab.value === value
          return (
            <button
              key={tab.value}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onChange(tab.value)}
              className={cx(
                'inline-flex items-center gap-2 whitespace-nowrap text-sm font-medium transition',
                variant === 'pill'
                  ? cx('rounded-lg px-3 py-1.5', active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900')
                  : cx('-mb-px border-b-2 px-3 pb-2.5', active ? 'border-brand-600 text-brand-800' : 'border-transparent text-slate-500 hover:text-slate-800'),
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className={cx('rounded-full px-1.5 py-px text-xs', active ? 'bg-brand-100 text-brand-800' : 'bg-slate-200/70 text-slate-600')}>
                  {tab.count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

import { Link } from 'react-router'
import { cx } from '@/components/ui/cx'

export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 64 64" className={cx('size-8', className)} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="currentColor" />
      <path d="M32 14 12 30h6v18h10V36h8v12h10V30h6L32 14Z" fill="#fff" />
      <circle cx="32" cy="28" r="3.5" fill="#f2b84b" />
    </svg>
  )
}

export default function Logo({ to = '/', light = false, className }) {
  return (
    <Link to={to} className={cx('inline-flex items-center gap-2.5', className)} aria-label="PGNest home">
      <LogoMark className={light ? 'text-white/15' : 'text-brand-700'} />
      <span className={cx('text-lg font-bold tracking-tight', light ? 'text-white' : 'text-slate-900')}>
        PG<span className={light ? 'text-accent-300' : 'text-brand-600'}>Nest</span>
      </span>
    </Link>
  )
}

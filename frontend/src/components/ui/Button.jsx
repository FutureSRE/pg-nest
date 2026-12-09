import { Link } from 'react-router'
import { Loader2 } from 'lucide-react'
import { cx } from './cx'

const VARIANTS = {
  primary: 'bg-brand-700 text-white shadow-sm shadow-brand-900/10 hover:bg-brand-800',
  secondary: 'bg-brand-50 text-brand-800 hover:bg-brand-100',
  outline: 'border border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  'danger-outline': 'border border-rose-200 bg-white text-rose-700 hover:bg-rose-50',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700',
  accent: 'bg-accent-300 text-brand-950 hover:bg-accent-400',
  white: 'bg-white text-brand-800 shadow-sm hover:bg-brand-50',
}

const SIZES = {
  xs: 'h-7 gap-1 px-2.5 text-xs',
  sm: 'h-8 gap-1.5 px-3 text-sm',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-12 gap-2 px-6 text-base',
  icon: 'size-9',
  'icon-sm': 'size-8',
}

export default function Button({
  to,
  href,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  iconRight: IconRight,
  className,
  children,
  disabled,
  ...props
}) {
  const classes = cx(
    'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg font-medium transition-colors',
    'disabled:pointer-events-none disabled:opacity-55',
    VARIANTS[variant],
    SIZES[size],
    className,
  )
  const iconSize = size === 'xs' ? 'size-3.5' : 'size-4'
  const content = (
    <>
      {loading ? <Loader2 className={cx(iconSize, 'animate-spin')} /> : Icon && <Icon className={iconSize} aria-hidden="true" />}
      {children}
      {IconRight && <IconRight className={iconSize} aria-hidden="true" />}
    </>
  )

  if (to && !disabled) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    )
  }
  return (
    <button type="button" className={classes} disabled={disabled || loading} {...props}>
      {content}
    </button>
  )
}

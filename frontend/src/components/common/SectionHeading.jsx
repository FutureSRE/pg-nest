import { cx } from '@/components/ui/cx'

export default function SectionHeading({ eyebrow, title, description, align = 'center', action, className }) {
  const centered = align === 'center'
  return (
    <div className={cx('flex flex-wrap items-end justify-between gap-4', centered && 'justify-center text-center', className)}>
      <div className={cx(centered && 'mx-auto max-w-2xl')}>
        {eyebrow && <p className="mb-2 text-sm font-semibold tracking-wide text-brand-600 uppercase">{eyebrow}</p>}
        <h2 className="text-2xl font-semibold sm:text-3xl">{title}</h2>
        {description && <p className="mt-3 text-base text-slate-600">{description}</p>}
      </div>
      {action}
    </div>
  )
}

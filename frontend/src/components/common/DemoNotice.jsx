import { Info } from 'lucide-react'
import { cx } from '@/components/ui/cx'

/** Makes it explicit that a flow is simulated in Phase 1 and not connected to a backend. */
export default function DemoNotice({ children, className }) {
  return (
    <div className={cx('flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900', className)}>
      <Info className="mt-0.5 size-4 shrink-0 text-sky-600" aria-hidden="true" />
      <p>{children}</p>
    </div>
  )
}

import { Loader2 } from 'lucide-react'
import Skeleton from '@/components/ui/Skeleton'
import { cx } from '@/components/ui/cx'

export default function PageLoader({ label = 'Loading', className }) {
  return (
    <div className={cx('flex min-h-[40vh] items-center justify-center', className)} role="status">
      <Loader2 className="size-6 animate-spin text-brand-600" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading">
      <Skeleton className="h-8 w-56" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  )
}

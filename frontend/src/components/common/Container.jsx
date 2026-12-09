import { cx } from '@/components/ui/cx'

export default function Container({ className, children }) {
  return <div className={cx('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}>{children}</div>
}

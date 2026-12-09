import { hashString } from '@/data/seed'
import { initials } from '@/services/format'
import { cx } from './cx'

const SIZES = { xs: 'size-6 text-[10px]', sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-14 text-lg', xl: 'size-20 text-2xl' }

export default function Avatar({ name = '', size = 'md', className }) {
  const hue = hashString(name) % 360
  return (
    <span
      className={cx('inline-grid shrink-0 place-items-center rounded-full font-semibold select-none', SIZES[size], className)}
      style={{ backgroundColor: `hsl(${hue} 45% 92%)`, color: `hsl(${hue} 45% 30%)` }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}

import { cx } from '@/components/ui/cx'

const COLS = [0, 1, 2, 3]
const ROWS = [0, 1, 2, 3]

/**
 * Illustrated placeholder used instead of property photos in Phase 1.
 * Each listing gets its own colour (`hue`) and layout (`variant`) so cards stay distinguishable.
 */
export default function PGImage({ hue = 172, variant = 0, className, children, label }) {
  const shift = (variant % 3) * 28 - 28
  return (
    <div
      className={cx('relative isolate overflow-hidden', className)}
      style={{ background: `linear-gradient(140deg, hsl(${hue} 40% 66%) 0%, hsl(${(hue + 28) % 360} 42% 36%) 100%)` }}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 -z-10 size-full" aria-hidden="true">
        <circle cx={320 - (variant % 4) * 55} cy="64" r="34" fill="#fff" opacity="0.18" />
        <path d="M0 260V150h40v-28h52v46h30v-58h58v40h40V96h66v64h42v-38h72v138z" fill="#fff" opacity="0.09" />
        <g transform={`translate(${shift} 0)`}>
          <path d="M110 86 195 40 280 86z" fill="#fff" opacity="0.28" />
          <rect x="120" y="84" width="150" height="176" rx="3" fill="#fff" opacity="0.2" />
          {COLS.map((c) =>
            ROWS.map((r) => (
              <rect
                key={`${c}-${r}`}
                x={134 + c * 33}
                y={100 + r * 33}
                width="22"
                height="22"
                rx="2"
                fill={(c + r + variant) % 3 === 0 ? '#fde68a' : '#fff'}
                opacity={(c + r + variant) % 3 === 0 ? 0.85 : 0.32}
              />
            )),
          )}
          <rect x="180" y="232" width="30" height="28" rx="2" fill="#fff" opacity="0.45" />
          <rect x="290" y="138" width="78" height="122" rx="3" fill="#fff" opacity="0.13" />
          {[0, 1, 2].map((r) => (
            <rect key={r} x="304" y={152 + r * 32} width="50" height="16" rx="2" fill="#fff" opacity="0.25" />
          ))}
        </g>
        <rect y="252" width="400" height="8" fill="#000" opacity="0.08" />
      </svg>
      {children}
    </div>
  )
}

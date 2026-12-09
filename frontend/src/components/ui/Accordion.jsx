import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cx } from './cx'

/** items = [{ id, title, content }] */
export default function Accordion({ items, defaultOpen = null, className }) {
  const [openId, setOpenId] = useState(defaultOpen)
  return (
    <div className={cx('divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white', className)}>
      {items.map((item) => {
        const open = openId === item.id
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenId(open ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-slate-900 transition hover:bg-slate-50 sm:px-6 sm:text-base"
              >
                {item.title}
                <ChevronDown className={cx('size-5 shrink-0 text-slate-400 transition-transform', open && 'rotate-180 text-brand-600')} />
              </button>
            </h3>
            {open && <div className="animate-fade-in px-5 pb-5 text-sm leading-relaxed text-slate-600 sm:px-6">{item.content}</div>}
          </div>
        )
      })}
    </div>
  )
}

import { useCallback, useState } from 'react'
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react'
import { ToastContext } from './ToastContext'

const TONES = {
  success: { icon: CheckCircle2, className: 'text-emerald-600' },
  info: { icon: Info, className: 'text-brand-600' },
  warning: { icon: AlertTriangle, className: 'text-amber-500' },
  error: { icon: XCircle, className: 'text-rose-600' },
}

let nextId = 0

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), [])

  const toast = useCallback(
    ({ title, description, tone = 'success', duration = 3800 }) => {
      nextId += 1
      const id = nextId
      setToasts((list) => [...list.slice(-3), { id, title, description, tone }])
      setTimeout(() => dismiss(id), duration)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex flex-col items-center gap-2 p-4 sm:items-end sm:p-6"
      >
        {toasts.map(({ id, title, description, tone }) => {
          const { icon: Icon, className } = TONES[tone] ?? TONES.info
          return (
            <div
              key={id}
              role="status"
              className="pointer-events-auto flex w-full max-w-sm animate-scale-in items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-900/10"
            >
              <Icon className={`mt-0.5 size-5 shrink-0 ${className}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">{title}</p>
                {description && <p className="mt-0.5 text-sm text-slate-600">{description}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(id)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Dismiss notification"
              >
                <X className="size-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

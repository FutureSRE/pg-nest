import { X, GitCompareArrows } from 'lucide-react'
import Button from '@/components/ui/Button'
import useCompare from '@/hooks/useCompare'
import { pgService } from '@/services/pgService'
import { MAX_COMPARE } from '@/context/CompareContext'

/** Floating tray listing PGs picked for comparison. */
export default function CompareBar({ className = '' }) {
  const { ids, remove, clear } = useCompare()
  if (!ids.length) return null
  const pgs = ids.map((id) => pgService.lookup(id)).filter(Boolean)

  return (
    <div className={`fixed inset-x-0 bottom-0 z-40 p-3 sm:p-4 ${className}`}>
      <div className="mx-auto flex max-w-4xl animate-fade-in flex-col gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl shadow-slate-900/10 backdrop-blur sm:flex-row sm:items-center sm:p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
          <GitCompareArrows className="size-4 text-brand-600" />
          Compare ({pgs.length}/{MAX_COMPARE})
        </div>
        <ul className="no-scrollbar flex flex-1 gap-2 overflow-x-auto">
          {pgs.map((pg) => (
            <li key={pg.id} className="flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 py-1 pr-1 pl-3 text-xs font-medium text-slate-700">
              {pg.name}
              <button
                type="button"
                onClick={() => remove(pg.id)}
                className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                aria-label={`Remove ${pg.name} from comparison`}
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={clear}>
            Clear
          </Button>
          <Button to="/compare" size="sm" className="flex-1 sm:flex-none" disabled={pgs.length < 2}>
            {pgs.length < 2 ? 'Add one more' : 'Compare now'}
          </Button>
        </div>
      </div>
    </div>
  )
}

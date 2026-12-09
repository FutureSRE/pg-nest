import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { CheckCircle2, Clock, Play, RotateCcw, Wrench } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import StatCard from '@/components/ui/StatCard'
import Button from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import { cx } from '@/components/ui/cx'
import useAsync from '@/hooks/useAsync'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { ownerService } from '@/services/ownerService'
import { pgService } from '@/services/pgService'
import { OWNER_PROPERTY_IDS, STAFF } from '@/data/owner'
import { formatDate } from '@/services/format'

const COLUMNS = [
  { status: 'Open', icon: Wrench, accent: 'border-t-sky-500' },
  { status: 'In progress', icon: Clock, accent: 'border-t-amber-500' },
  { status: 'Resolved', icon: CheckCircle2, accent: 'border-t-emerald-500' },
]
const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 }

export default function OwnerMaintenance() {
  useDocumentTitle('Maintenance tickets')
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const property = searchParams.get('pg') ?? ''
  const [priority, setPriority] = useState('')
  const { data: tickets, initialLoading, setData } = useAsync(() => ownerService.tickets(), [])

  if (initialLoading) return <DashboardSkeleton />

  const visible = tickets.filter((t) => (!property || t.pgId === property) && (!priority || t.priority === priority))
  const patch = (id, changes) => setData((list) => list.map((t) => (t.id === id ? { ...t, ...changes } : t)))

  const move = (ticket, status) => {
    if (status === 'In progress' && !ticket.assignee) {
      toast({ title: 'Assign someone first', description: 'Choose a staff member before starting work.', tone: 'warning' })
      return
    }
    patch(ticket.id, { status })
    toast({ title: `${ticket.id} moved to ${status.toLowerCase()}`, description: `${ticket.raisedBy} will be notified once messaging is connected.` })
  }

  const highOpen = tickets.filter((t) => t.priority === 'High' && t.status !== 'Resolved').length

  return (
    <>
      <PageHeader
        title="Maintenance ticket management"
        description="Assign, track and resolve resident issues across your properties."
        actions={
          <>
            <Select
              aria-label="Filter by property"
              value={property}
              onChange={(e) => setSearchParams(e.target.value ? { pg: e.target.value } : {})}
              placeholder="All properties"
              options={OWNER_PROPERTY_IDS.map((id) => ({ value: id, label: pgService.lookup(id).name }))}
              className="w-52"
            />
            <Select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)} placeholder="All priorities" options={['High', 'Medium', 'Low']} className="w-40" />
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {COLUMNS.map(({ status, icon }) => (
          <StatCard key={status} label={status} value={visible.filter((t) => t.status === status).length} icon={icon} tone={status === 'Open' ? 'info' : status === 'In progress' ? 'warning' : 'success'} />
        ))}
        <StatCard label="High priority open" value={highOpen} icon={Wrench} tone="danger" hint="Target: resolve within 24h" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {COLUMNS.map(({ status, icon: Icon, accent }) => {
          const items = visible.filter((t) => t.status === status).sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
          return (
            <section key={status} className={cx('rounded-2xl border border-t-4 border-slate-200 bg-slate-100/60 p-3', accent)} aria-label={`${status} tickets`}>
              <header className="flex items-center justify-between px-1 pb-3">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Icon className="size-4 text-slate-500" /> {status}
                </h2>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600 shadow-sm">{items.length}</span>
              </header>
              <div className="space-y-3">
                {items.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">No tickets</p>}
                {items.map((t) => (
                  <article key={t.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{t.title}</p>
                      <StatusBadge status={t.priority} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {t.id} · {t.pg.name} · Room {t.room}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {t.category} · by {t.raisedBy} · {formatDate(t.createdAt)}
                    </p>
                    <div className="mt-3">
                      <label className="sr-only" htmlFor={`assign-${t.id}`}>
                        Assignee
                      </label>
                      <select
                        id={`assign-${t.id}`}
                        value={t.assignee}
                        onChange={(e) => patch(t.id, { assignee: e.target.value })}
                        disabled={t.status === 'Resolved'}
                        className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs text-slate-700 focus:border-brand-500 focus:outline-none disabled:opacity-60"
                      >
                        <option value="">Unassigned</option>
                        {STAFF.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div className="mt-3 flex gap-2">
                      {status === 'Open' && (
                        <Button size="xs" variant="secondary" icon={Play} className="flex-1" onClick={() => move(t, 'In progress')}>
                          Start work
                        </Button>
                      )}
                      {status === 'In progress' && (
                        <Button size="xs" variant="success" icon={CheckCircle2} className="flex-1" onClick={() => move(t, 'Resolved')}>
                          Mark resolved
                        </Button>
                      )}
                      {status === 'Resolved' && (
                        <Button size="xs" variant="outline" icon={RotateCcw} className="flex-1" onClick={() => move(t, 'Open')}>
                          Reopen
                        </Button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}

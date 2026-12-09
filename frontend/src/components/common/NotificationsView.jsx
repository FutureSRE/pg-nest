import { useMemo, useState } from 'react'
import { Bell, BellOff, CalendarCheck, CheckCheck, FileText, IndianRupee, Megaphone, UserRound, Wrench } from 'lucide-react'
import Card from '@/components/ui/Card'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import { cx } from '@/components/ui/cx'
import { formatDateTime, formatRelativeTime } from '@/services/format'

const TYPE_META = {
  payment: { label: 'Payments', icon: IndianRupee, className: 'bg-emerald-50 text-emerald-600' },
  maintenance: { label: 'Maintenance', icon: Wrench, className: 'bg-amber-50 text-amber-600' },
  announcement: { label: 'Announcements', icon: Megaphone, className: 'bg-sky-50 text-sky-600' },
  booking: { label: 'Bookings', icon: CalendarCheck, className: 'bg-brand-50 text-brand-700' },
  document: { label: 'Documents', icon: FileText, className: 'bg-violet-50 text-violet-600' },
  tenant: { label: 'Tenants', icon: UserRound, className: 'bg-rose-50 text-rose-600' },
}

/** Shared notification centre for the tenant and owner dashboards. */
export default function NotificationsView({ notifications, onChange }) {
  const [filter, setFilter] = useState('all')

  const types = useMemo(() => [...new Set(notifications.map((n) => n.type))], [notifications])
  const unread = notifications.filter((n) => !n.read).length

  const tabs = [
    { value: 'all', label: 'All', count: notifications.length },
    { value: 'unread', label: 'Unread', count: unread },
    ...types.map((t) => ({ value: t, label: TYPE_META[t]?.label ?? t })),
  ]

  const visible = notifications
    .filter((n) => (filter === 'all' ? true : filter === 'unread' ? !n.read : n.type === filter))
    .sort((a, b) => new Date(b.time) - new Date(a.time))

  const setRead = (id, read) => onChange(notifications.map((n) => (n.id === id ? { ...n, read } : n)))
  const markAll = () => onChange(notifications.map((n) => ({ ...n, read: true })))
  const remove = (id) => onChange(notifications.filter((n) => n.id !== id))

  return (
    <Card padded={false}>
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <Tabs tabs={tabs} value={filter} onChange={setFilter} />
        <Button variant="outline" size="sm" icon={CheckCheck} onClick={markAll} disabled={!unread}>
          Mark all as read
        </Button>
      </div>
      {visible.length === 0 ? (
        <EmptyState icon={filter === 'unread' ? BellOff : Bell} title="You're all caught up" description="There are no notifications in this view." />
      ) : (
        <ul className="divide-y divide-slate-100">
          {visible.map((n) => {
            const meta = TYPE_META[n.type] ?? TYPE_META.announcement
            const Icon = meta.icon
            return (
              <li key={n.id} className={cx('flex gap-4 px-4 py-4 sm:px-5', !n.read && 'bg-brand-50/40')}>
                <span className={cx('grid size-10 shrink-0 place-items-center rounded-xl', meta.className)}>
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                    {!n.read && <span className="size-2 rounded-full bg-brand-500" aria-label="Unread" />}
                  </div>
                  <p className="mt-0.5 text-sm text-slate-600">{n.message}</p>
                  <p className="mt-1.5 text-xs text-slate-400" title={formatDateTime(n.time)}>
                    {formatRelativeTime(n.time)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-start">
                  <Button variant="ghost" size="xs" onClick={() => setRead(n.id, !n.read)}>
                    {n.read ? 'Mark unread' : 'Mark read'}
                  </Button>
                  <Button variant="ghost" size="xs" className="text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => remove(n.id)}>
                    Dismiss
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

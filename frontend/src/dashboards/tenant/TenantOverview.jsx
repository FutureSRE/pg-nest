import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Bell, CalendarClock, FileUp, IndianRupee, Phone, Wrench } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import PGImage from '@/components/common/PGImage'
import StatusBadge from '@/components/common/StatusBadge'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card, { CardHeader } from '@/components/ui/Card'
import StatCard from '@/components/ui/StatCard'
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import EmptyState from '@/components/ui/EmptyState'
import useAsync from '@/hooks/useAsync'
import useAuth from '@/hooks/useAuth'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { tenantService } from '@/services/tenantService'
import { ROOM_TYPES } from '@/data/amenities'
import { formatCurrency, formatDate, formatRelativeTime } from '@/services/format'
import PayRentModal from './PayRentModal'

function greetingFor(hour) {
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function TenantOverview() {
  useDocumentTitle('Tenant overview')
  const { user } = useAuth()
  const toast = useToast()
  const [now] = useState(() => new Date())
  const [paying, setPaying] = useState(false)
  const { data, initialLoading, setData } = useAsync(() => tenantService.overview(), [])

  if (initialLoading) return <DashboardSkeleton />

  const { stay, payments, tickets, notifications } = data
  const dueItems = payments.filter((p) => p.status === 'Due' || p.status === 'Overdue')
  const dueTotal = dueItems.reduce((s, p) => s + p.amount, 0)
  const nextDue = dueItems.map((p) => p.dueDate).sort()[0]
  const openTickets = tickets.filter((t) => t.status !== 'Resolved')
  const unread = notifications.filter((n) => !n.read)

  const start = new Date(stay.moveInDate)
  const end = new Date(stay.agreementEnd)
  const agreementPct = ((now - start) / (end - start)) * 100
  const daysLeft = Math.max(0, Math.ceil((end - now) / 86400000))

  const onPaid = ({ ids, method, paidOn }) => {
    setData((d) => ({ ...d, payments: d.payments.map((p) => (ids.includes(p.id) ? { ...p, status: 'Paid', method, paidOn } : p)) }))
    setPaying(false)
  }

  return (
    <>
      <PageHeader
        title={`${greetingFor(now.getHours())}, ${user.name.split(' ')[0]}`}
        description={`Here's what's happening with your stay at ${stay.pg.name}.`}
        actions={
          <Button to="/tenant/maintenance" variant="outline" icon={Wrench}>
            Raise a ticket
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Amount due" value={formatCurrency(dueTotal)} icon={IndianRupee} tone={dueTotal ? 'warning' : 'success'} hint={dueTotal ? `${dueItems.length} items pending` : 'All dues cleared'} />
        <StatCard label="Next due date" value={nextDue ? formatDate(nextDue, { day: 'numeric', month: 'short' }) : '—'} icon={CalendarClock} tone="info" hint={`Rent due on the ${stay.rentDueDay}th`} />
        <StatCard label="Open tickets" value={openTickets.length} icon={Wrench} tone="purple" hint={`${tickets.length - openTickets.length} resolved`} />
        <StatCard label="Unread notifications" value={unread.length} icon={Bell} tone="brand" hint="Last 30 days" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card padded={false} className="overflow-hidden xl:col-span-2">
          <div className="grid md:grid-cols-[220px_1fr]">
            <PGImage hue={stay.pg.hue} className="h-40 md:h-full" />
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Current stay</p>
                  <h2 className="mt-1 text-lg font-semibold">{stay.pg.name}</h2>
                  <p className="text-sm text-slate-500">
                    {stay.pg.locality}, {stay.pg.city}
                  </p>
                </div>
                <StatusBadge status="Active" />
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                {[
                  ['Room', `${stay.roomNumber} · ${stay.bed}`],
                  ['Type', ROOM_TYPES[stay.roomType]],
                  ['Rent', `${formatCurrency(stay.monthlyRent)}/mo`],
                  ['Moved in', formatDate(stay.moveInDate)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-slate-500">{k}</dt>
                    <dd className="font-medium text-slate-900">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5">
                <div className="mb-1.5 flex justify-between text-xs text-slate-500">
                  <span>Agreement progress</span>
                  <span>
                    {daysLeft} days left · ends {formatDate(stay.agreementEnd)}
                  </span>
                </div>
                <ProgressBar value={agreementPct} tone="brand" label="Agreement progress" />
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button to="/tenant/room" variant="secondary" size="sm" iconRight={ArrowRight}>
                  Room details
                </Button>
                <Button variant="ghost" size="sm" icon={Phone} onClick={() => toast({ title: `${stay.warden.name} (Warden)`, description: `${stay.warden.phone} · available ${stay.warden.hours}`, tone: 'info' })}>
                  Contact warden
                </Button>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Upcoming payments" description={dueItems.length ? 'Pay before the due date to avoid late fees.' : undefined} />
          {dueItems.length ? (
            <>
              <ul className="space-y-3">
                {dueItems.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm">
                    <div>
                      <p className="font-medium text-slate-900">{p.description}</p>
                      <p className="text-xs text-slate-500">Due {formatDate(p.dueDate)}</p>
                    </div>
                    <span className="font-semibold text-slate-900">{formatCurrency(p.amount)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-sm text-slate-500">Total due</span>
                <span className="text-lg font-semibold text-slate-900">{formatCurrency(dueTotal)}</span>
              </div>
              <Button className="mt-4 w-full" onClick={() => setPaying(true)}>
                Pay now
              </Button>
            </>
          ) : (
            <EmptyState icon={IndianRupee} title="You're all paid up" description="No pending dues right now." className="py-6" />
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Maintenance tickets"
            action={
              <Link to="/tenant/maintenance" className="text-sm font-medium text-brand-700 hover:underline">
                View all
              </Link>
            }
          />
          <ul className="divide-y divide-slate-100">
            {tickets.slice(0, 4).map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{t.title}</p>
                  <p className="text-xs text-slate-500">
                    {t.id} · {t.category} · {formatDate(t.createdAt)}
                  </p>
                </div>
                <StatusBadge status={t.status} />
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader
            title="Recent updates"
            action={
              <Link to="/tenant/notifications" className="text-sm font-medium text-brand-700 hover:underline">
                All
              </Link>
            }
          />
          <ul className="space-y-4">
            {notifications.slice(0, 4).map((n) => (
              <li key={n.id} className="flex gap-3">
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read ? 'bg-slate-300' : 'bg-brand-500'}`} />
                <div>
                  <p className="text-sm font-medium text-slate-900">{n.title}</p>
                  <p className="text-xs text-slate-500">{formatRelativeTime(n.time)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { to: '/tenant/documents', icon: FileUp, title: 'Complete your KYC', text: '2 documents need your attention' },
          { to: '/tenant/payments', icon: IndianRupee, title: 'Payment history', text: 'Receipts and past payments' },
          { to: '/tenant/bookings', icon: CalendarClock, title: 'Booking history', text: 'Past and upcoming stays' },
        ].map(({ to, icon: Icon, title, text }) => (
          <Link key={to} to={to} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-sm">
            <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <Icon className="size-5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900">{title}</p>
              <p className="text-xs text-slate-500">{text}</p>
            </div>
            <ArrowRight className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
          </Link>
        ))}
      </div>

      {paying && <PayRentModal items={dueItems} onClose={() => setPaying(false)} onPaid={onPaid} />}
    </>
  )
}

import { Link } from 'react-router'
import { AlertTriangle, BedDouble, CalendarCheck, IndianRupee, Plus, Wallet } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import { ChartLegend, DonutChart, TrendAreaChart } from '@/components/charts/Charts'
import Card, { CardHeader } from '@/components/ui/Card'
import StatCard from '@/components/ui/StatCard'
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import Avatar from '@/components/ui/Avatar'
import useAsync from '@/hooks/useAsync'
import useAuth from '@/hooks/useAuth'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { ownerService } from '@/services/ownerService'
import { ROOM_TYPES } from '@/data/amenities'
import { formatCompactCurrency, formatCurrency, formatDate } from '@/services/format'

export default function OwnerOverview() {
  useDocumentTitle('Owner overview')
  const { user } = useAuth()
  const { data, initialLoading } = useAsync(() => ownerService.overview(), [])

  if (initialLoading) return <DashboardSkeleton />

  const { properties, totalBeds, occupiedBeds, revenueSeries, pendingBookings, openTickets, overduePayments, pendingAmount } = data
  const occupancy = (occupiedBeds / totalBeds) * 100
  const current = revenueSeries.at(-1)
  const previous = revenueSeries.at(-2)
  const growth = ((current.expected - previous.expected) / previous.expected) * 100

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user.name.split(' ')[0]}`}
        description={`Here's how your ${properties.length} properties are performing this month.`}
        actions={
          <>
            <Button to="/owner/bookings" variant="outline" icon={CalendarCheck}>
              Review bookings
            </Button>
            <Button to="/owner/properties" icon={Plus}>
              Add property
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Bed occupancy" value={`${occupancy.toFixed(1)}%`} icon={BedDouble} tone="brand" trend={{ value: '+2.1 pts', direction: 'up' }} hint={`${occupiedBeds}/${totalBeds} beds filled`} />
        <StatCard label="Expected revenue (Dec)" value={formatCompactCurrency(current.expected)} icon={IndianRupee} tone="success" trend={{ value: `${growth >= 0 ? '+' : ''}${growth.toFixed(1)}%`, direction: growth >= 0 ? 'up' : 'down' }} hint="vs last month" />
        <StatCard label="Pending rent" value={formatCompactCurrency(pendingAmount)} icon={Wallet} tone="warning" hint={`${overduePayments.length} overdue`} />
        <StatCard label="Booking requests" value={pendingBookings.length} icon={CalendarCheck} tone="purple" hint="Awaiting your review" />
      </div>

      {overduePayments.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <AlertTriangle className="size-5 shrink-0 text-amber-600" />
          <p className="flex-1 text-sm text-amber-900">
            <span className="font-semibold">{overduePayments.length} rent payments are overdue</span> ({overduePayments.map((p) => p.tenantName).join(', ')}). Send a reminder or record cash payments.
          </p>
          <Button to="/owner/payments" size="sm" variant="outline">
            View payments
          </Button>
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Revenue analytics" description="Expected rent vs amount collected, 2026" />
          <TrendAreaChart
            data={revenueSeries}
            series={[
              { key: 'expected', name: 'Expected' },
              { key: 'collected', name: 'Collected', color: '#ee9f25' },
            ]}
            valueFormatter={formatCurrency}
            yFormatter={formatCompactCurrency}
            height={300}
          />
        </Card>
        <Card>
          <CardHeader title="Overall occupancy" description="Across all active properties" />
          <DonutChart
            data={[
              { name: 'Occupied', value: occupiedBeds },
              { name: 'Vacant', value: totalBeds - occupiedBeds },
            ]}
            valueFormatter={(v) => `${v} beds`}
            centerValue={`${Math.round(occupancy)}%`}
            centerLabel="occupied"
            height={200}
          />
          <div className="mt-4">
            <ChartLegend
              items={[
                { label: 'Occupied beds', value: occupiedBeds },
                { label: 'Vacant beds', value: totalBeds - occupiedBeds },
              ]}
            />
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Occupancy by property"
            action={
              <Link to="/owner/properties" className="text-sm font-medium text-brand-700 hover:underline">
                Manage
              </Link>
            }
          />
          <ul className="space-y-5">
            {properties.map((p) => {
              const pct = (p.occupiedBeds / p.totalBeds) * 100
              return (
                <li key={p.id}>
                  <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-900">
                      {p.name} <span className="font-normal text-slate-500">· {p.locality}</span>
                    </span>
                    <span className="text-slate-500">
                      {p.occupiedBeds}/{p.totalBeds} beds · <span className="font-medium text-slate-900">{formatCompactCurrency(p.monthlyRevenue)}/mo</span>
                    </span>
                  </div>
                  <ProgressBar value={pct} label={`${p.name} occupancy`} />
                </li>
              )
            })}
          </ul>
        </Card>

        <Card>
          <CardHeader
            title="Open tickets"
            action={
              <Link to="/owner/maintenance" className="text-sm font-medium text-brand-700 hover:underline">
                View all
              </Link>
            }
          />
          <ul className="divide-y divide-slate-100">
            {openTickets.slice(0, 5).map((t) => (
              <li key={t.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{t.title}</p>
                  <p className="text-xs text-slate-500">
                    {t.pg.name} · Room {t.room}
                  </p>
                </div>
                <StatusBadge status={t.priority} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Pending booking requests"
          action={
            <Button to="/owner/bookings" size="sm" variant="outline">
              Review all
            </Button>
          }
        />
        <ul className="grid gap-3 md:grid-cols-3">
          {pendingBookings.map((b) => (
            <li key={b.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-3">
                <Avatar name={b.tenantName} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{b.tenantName}</p>
                  <p className="text-xs text-slate-500">Requested {formatDate(b.requestedOn)}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-700">
                {ROOM_TYPES[b.roomType]} · {b.pg.name}
              </p>
              <p className="text-xs text-slate-500">
                Move-in {formatDate(b.moveIn)} · {b.duration} months · {formatCurrency(b.amount)}/mo
              </p>
            </li>
          ))}
        </ul>
      </Card>
    </>
  )
}

import { Link } from 'react-router'
import { Activity, ArrowRight, Building2, CalendarCheck, ClipboardCheck, IndianRupee, Timer, UserCheck, Users } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import { ChartLegend, DonutChart, SimpleBarChart, TrendAreaChart } from '@/components/charts/Charts'
import Card, { CardHeader } from '@/components/ui/Card'
import StatCard from '@/components/ui/StatCard'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import useAsync from '@/hooks/useAsync'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { adminService } from '@/services/adminService'
import { formatCompactCurrency, formatNumber, formatRelativeTime } from '@/services/format'

export default function AdminOverview() {
  useDocumentTitle('Admin overview')
  const { data, initialLoading } = useAsync(() => adminService.overview(), [])

  if (initialLoading) return <DashboardSkeleton />

  const { kpis, growth, cities, pendingOwners, pendingProperties, recentAudit } = data
  const prev = growth.at(-2)
  const userGrowth = ((kpis.totalUsers - prev.users) / prev.users) * 100
  const bookingGrowth = ((kpis.bookingsThisMonth - prev.bookings) / prev.bookings) * 100

  return (
    <>
      <PageHeader
        title="Platform overview"
        description="Health of the PGNest marketplace at a glance."
        actions={
          <Button to="/admin/reports" variant="outline" iconRight={ArrowRight}>
            Full reports
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total users" value={formatNumber(kpis.totalUsers)} icon={Users} tone="brand" trend={{ value: `+${userGrowth.toFixed(1)}%`, direction: 'up' }} hint="vs last month" />
        <StatCard label="Active listings" value={formatNumber(kpis.activeListings)} icon={Building2} tone="info" hint="Across 18 cities" />
        <StatCard label="Bookings (Dec)" value={formatNumber(kpis.bookingsThisMonth)} icon={CalendarCheck} tone="purple" trend={{ value: `+${bookingGrowth.toFixed(1)}%`, direction: 'up' }} hint="vs last month" />
        <StatCard label="GMV (Dec)" value={formatCompactCurrency(kpis.gmvThisMonth)} icon={IndianRupee} tone="success" hint="Rent processed via platform" />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Link to="/admin/owner-verification" className="group flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 transition hover:shadow-sm">
          <span className="grid size-11 place-items-center rounded-xl bg-white text-amber-600 shadow-sm">
            <UserCheck className="size-5" />
          </span>
          <div className="flex-1">
            <p className="text-2xl font-semibold text-slate-900">{pendingOwners}</p>
            <p className="text-sm text-amber-900">Owner verifications pending</p>
          </div>
          <ArrowRight className="size-4 text-amber-500 transition group-hover:translate-x-0.5" />
        </Link>
        <Link to="/admin/property-approvals" className="group flex items-center gap-4 rounded-2xl border border-sky-200 bg-sky-50 p-5 transition hover:shadow-sm">
          <span className="grid size-11 place-items-center rounded-xl bg-white text-sky-600 shadow-sm">
            <ClipboardCheck className="size-5" />
          </span>
          <div className="flex-1">
            <p className="text-2xl font-semibold text-slate-900">{pendingProperties}</p>
            <p className="text-sm text-sky-900">Properties awaiting approval</p>
          </div>
          <ArrowRight className="size-4 text-sky-500 transition group-hover:translate-x-0.5" />
        </Link>
        <StatCard label="Platform occupancy" value={`${kpis.occupancyRate}%`} icon={Activity} tone="success" hint="Beds filled on listed PGs" />
        <StatCard label="Avg. ticket resolution" value={`${kpis.avgResolutionHours} h`} icon={Timer} tone="warning" trend={{ value: '-2.3 h', direction: 'down', positive: true }} hint="Target under 24 h" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="User growth" description="Registered users, 2026" />
          <TrendAreaChart data={growth} series={[{ key: 'users', name: 'Users' }]} valueFormatter={formatNumber} yFormatter={(v) => `${Math.round(v / 1000)}k`} height={280} />
        </Card>
        <Card>
          <CardHeader title="Listings by city" />
          <DonutChart data={cities.map((c) => ({ name: c.city, value: c.listings }))} valueFormatter={formatNumber} centerValue={formatNumber(cities.reduce((s, c) => s + c.listings, 0))} centerLabel="listings" height={190} />
          <div className="mt-4">
            <ChartLegend items={cities.map((c) => ({ label: c.city, value: formatNumber(c.listings) }))} />
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Bookings by city" description="December 2026" />
          <SimpleBarChart data={cities} xKey="city" series={[{ key: 'bookings', name: 'Bookings' }]} valueFormatter={formatNumber} height={260} />
        </Card>
        <Card>
          <CardHeader
            title="Recent activity"
            action={
              <Link to="/admin/audit" className="text-sm font-medium text-brand-700 hover:underline">
                Audit log
              </Link>
            }
          />
          <ul className="space-y-4">
            {recentAudit.map((log) => (
              <li key={log.id} className="flex gap-3">
                <Avatar name={log.actor} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-800">
                    <span className="font-medium">{log.actor}</span> {log.action.toLowerCase()}
                  </p>
                  <p className="truncate text-xs text-slate-500">{log.target}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{formatRelativeTime(log.timestamp)}</p>
                </div>
                <StatusBadge status={log.severity} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  )
}

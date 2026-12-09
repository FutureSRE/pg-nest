import { useState } from 'react'
import { Activity, CalendarCheck, Download, IndianRupee, Printer, Users } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import { ChartLegend, DonutChart, SimpleBarChart, SimpleLineChart } from '@/components/charts/Charts'
import Card, { CardHeader } from '@/components/ui/Card'
import StatCard from '@/components/ui/StatCard'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import DataTable from '@/components/ui/DataTable'
import { cx } from '@/components/ui/cx'
import useAsync from '@/hooks/useAsync'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { adminService } from '@/services/adminService'
import { downloadCSV, formatCompactCurrency, formatNumber } from '@/services/format'

const RANGES = [
  { value: '3m', label: 'Last 3 months' },
  { value: '6m', label: 'Last 6 months' },
  { value: '12m', label: 'Last 12 months' },
]

export default function AdminReports() {
  useDocumentTitle('Platform reports')
  const [range, setRange] = useState('12m')
  const { data, initialLoading, loading } = useAsync(() => adminService.reports(range), [range])

  if (initialLoading) return <DashboardSkeleton />

  const { series, cities, topProperties, totals } = data
  const rangeLabel = RANGES.find((r) => r.value === range).label.toLowerCase()

  const exportCSV = () =>
    downloadCSV(
      `pgnest-report-${range}.csv`,
      series.map((m) => ({ Month: m.month, Users: m.users, Bookings: m.bookings, 'Revenue (₹ lakh)': m.revenue })),
    )

  return (
    <>
      <PageHeader
        title="Platform reports & statistics"
        description="Marketplace performance across bookings, revenue, users and cities."
        actions={
          <>
            <Button variant="outline" icon={Printer} onClick={() => window.print()}>
              Print
            </Button>
            <Button variant="outline" icon={Download} onClick={exportCSV}>
              Export CSV
            </Button>
          </>
        }
      />

      <Tabs tabs={RANGES} value={range} onChange={setRange} className="mb-6" />

      <div className={cx('space-y-6 transition-opacity', loading && 'opacity-60')}>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard label="Bookings" value={formatNumber(totals.bookings)} icon={CalendarCheck} tone="purple" hint={rangeLabel} />
          <StatCard label="Revenue (GMV)" value={formatCompactCurrency(totals.revenueLakhs * 1e5)} icon={IndianRupee} tone="success" hint={rangeLabel} />
          <StatCard label="New users" value={`+${formatNumber(totals.newUsers)}`} icon={Users} tone="brand" hint={rangeLabel} />
          <StatCard label="Avg. occupancy" value={`${totals.avgOccupancy}%`} icon={Activity} tone="info" hint="Listed beds filled" />
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader title="Revenue trend" description="Gross rent processed, ₹ lakh" />
            <SimpleLineChart data={series} series={[{ key: 'revenue', name: 'Revenue (₹ L)' }]} valueFormatter={(v) => `₹${v} L`} height={260} />
          </Card>
          <Card>
            <CardHeader title="Bookings per month" />
            <SimpleBarChart data={series} xKey="month" series={[{ key: 'bookings', name: 'Bookings', color: '#4aa1a4' }]} valueFormatter={formatNumber} height={260} />
          </Card>
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <Card>
            <CardHeader title="Bookings share by city" />
            <DonutChart data={cities.map((c) => ({ name: c.city, value: c.bookings }))} valueFormatter={formatNumber} height={190} centerValue={formatNumber(cities.reduce((s, c) => s + c.bookings, 0))} centerLabel="this month" />
            <div className="mt-4">
              <ChartLegend items={cities.map((c) => ({ label: c.city, value: formatNumber(c.bookings) }))} />
            </div>
          </Card>
          <Card className="xl:col-span-2">
            <CardHeader title="Occupancy by city" description="Share of listed beds currently occupied" />
            <SimpleBarChart data={cities} xKey="city" layout="vertical" series={[{ key: 'occupancy', name: 'Occupancy %' }]} valueFormatter={(v) => `${v}%`} yFormatter={(v) => `${v}%`} height={300} />
          </Card>
        </div>

        <Card>
          <CardHeader title="Top performing properties" description="By bookings this year" />
          <DataTable
            rowKey="pgId"
            columns={[
              { key: 'rank', header: '#', render: (r) => topProperties.indexOf(r) + 1 },
              {
                key: 'name',
                header: 'Property',
                render: (r) => (
                  <div>
                    <p className="font-medium text-slate-900">{r.pg.name}</p>
                    <p className="text-xs text-slate-500">
                      {r.pg.locality}, {r.pg.city}
                    </p>
                  </div>
                ),
              },
              { key: 'bookings', header: 'Bookings', align: 'right' },
              { key: 'revenue', header: 'Revenue', align: 'right', render: (r) => formatCompactCurrency(r.revenue) },
              { key: 'rating', header: 'Rating', align: 'right', render: (r) => `★ ${r.rating}` },
            ]}
            rows={topProperties}
          />
        </Card>
      </div>
    </>
  )
}

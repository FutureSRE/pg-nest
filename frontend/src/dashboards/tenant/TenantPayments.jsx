import { useState } from 'react'
import { CalendarClock, CheckCircle2, Download, IndianRupee, Percent, Search, Wallet } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import { SimpleBarChart } from '@/components/charts/Charts'
import Card, { CardHeader } from '@/components/ui/Card'
import StatCard from '@/components/ui/StatCard'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import DataTable from '@/components/ui/DataTable'
import EmptyState from '@/components/ui/EmptyState'
import { Checkbox } from '@/components/ui/Field'
import useAsync from '@/hooks/useAsync'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { tenantService } from '@/services/tenantService'
import { formatCompactCurrency, formatCurrency, formatDate } from '@/services/format'
import PayRentModal from './PayRentModal'

/** Generates a plain-text receipt in the browser. Phase 2 will serve signed PDF receipts. */
function downloadReceipt(payment) {
  const lines = [
    'PGNest · Payment receipt (DEMO)',
    '--------------------------------',
    `Receipt no:   ${payment.receiptNo ?? '—'}`,
    `Payment ID:   ${payment.id}`,
    `Description:  ${payment.description}`,
    `Amount:       ${formatCurrency(payment.amount)}`,
    `Paid on:      ${formatDate(payment.paidOn)}`,
    `Method:       ${payment.method}`,
    '',
    'This receipt was generated from sample data and is not a valid tax document.',
  ]
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${payment.receiptNo ?? payment.id}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

export default function TenantPayments() {
  useDocumentTitle('Rent & payments')
  const [tab, setTab] = useState('All')
  const [query, setQuery] = useState('')
  const [selectedIds, setSelectedIds] = useState(null)
  const [paying, setPaying] = useState(false)
  const { data, initialLoading, setData } = useAsync(() => tenantService.payments(), [])

  if (initialLoading) return <DashboardSkeleton />

  const { payments, chart, stay } = data
  const due = payments.filter((p) => p.status === 'Due' || p.status === 'Overdue')
  const paid = payments.filter((p) => p.status.startsWith('Paid'))
  const chosen = selectedIds ?? due.map((p) => p.id)
  const chosenItems = due.filter((p) => chosen.includes(p.id))
  const outstanding = due.reduce((s, p) => s + p.amount, 0)
  const paidThisYear = paid.filter((p) => p.paidOn?.startsWith('2026')).reduce((s, p) => s + p.amount, 0)
  const rentPayments = paid.filter((p) => p.description.startsWith('Rent'))
  const onTime = rentPayments.filter((p) => p.status === 'Paid').length
  const onTimeRate = rentPayments.length ? Math.round((onTime / rentPayments.length) * 100) : 100

  const q = query.trim().toLowerCase()
  const visible = payments.filter(
    (p) =>
      (tab === 'All' || (tab === 'Paid' ? p.status.startsWith('Paid') : p.status === 'Due' || p.status === 'Overdue')) &&
      (!q || p.description.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)),
  )

  const toggle = (id) => setSelectedIds(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id])

  const onPaid = ({ ids, method, paidOn }) => {
    setData((d) => ({
      ...d,
      payments: d.payments.map((p) => (ids.includes(p.id) ? { ...p, status: 'Paid', method, paidOn, receiptNo: `DEMO-${p.id.slice(-5)}` } : p)),
    }))
    setSelectedIds(null)
    setPaying(false)
  }

  const columns = [
    {
      key: 'description',
      header: 'Description',
      render: (p) => (
        <div>
          <p className="font-medium text-slate-900">{p.description}</p>
          <p className="text-xs text-slate-500">{p.id}</p>
        </div>
      ),
    },
    { key: 'dueDate', header: 'Due date', render: (p) => formatDate(p.dueDate) },
    { key: 'paidOn', header: 'Paid on', render: (p) => (p.paidOn ? formatDate(p.paidOn) : '—') },
    { key: 'method', header: 'Method', render: (p) => p.method ?? '—' },
    { key: 'amount', header: 'Amount', align: 'right', render: (p) => <span className="font-medium text-slate-900">{formatCurrency(p.amount)}</span> },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
    {
      key: 'receipt',
      header: '',
      align: 'right',
      render: (p) =>
        p.paidOn ? (
          <Button variant="ghost" size="xs" icon={Download} onClick={() => downloadReceipt(p)}>
            Receipt
          </Button>
        ) : null,
    },
  ]

  return (
    <>
      <PageHeader title="Rent & payments" description={`Monthly rent ${formatCurrency(stay.monthlyRent)} · due on the ${stay.rentDueDay}th of every month`} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Outstanding" value={formatCurrency(outstanding)} icon={Wallet} tone={outstanding ? 'warning' : 'success'} hint={`${due.length} pending items`} />
        <StatCard label="Paid in 2026" value={formatCurrency(paidThisYear)} icon={IndianRupee} tone="brand" hint="Including deposit" />
        <StatCard label="Next due" value={due[0] ? formatDate(due[0].dueDate, { day: 'numeric', month: 'short' }) : 'Nothing due'} icon={CalendarClock} tone="info" />
        <StatCard label="On-time payments" value={`${onTimeRate}%`} icon={Percent} tone="success" hint={`${onTime} of ${rentPayments.length} rent payments`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-2">
          <CardHeader title="Pending dues" description="Select the items you want to pay." />
          {due.length ? (
            <>
              <ul className="space-y-2">
                {due.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
                    <Checkbox checked={chosen.includes(p.id)} onChange={() => toggle(p.id)} label={p.description} description={`Due ${formatDate(p.dueDate)}`} />
                    <span className="text-sm font-semibold text-slate-900">{formatCurrency(p.amount)}</span>
                  </li>
                ))}
              </ul>
              <Button className="mt-4 w-full" disabled={!chosenItems.length} onClick={() => setPaying(true)}>
                Pay {formatCurrency(chosenItems.reduce((s, p) => s + p.amount, 0))}
              </Button>
            </>
          ) : (
            <EmptyState icon={CheckCircle2} title="No pending dues" description="You're all caught up. Nice!" className="py-8" />
          )}
        </Card>

        <Card className="xl:col-span-3">
          <CardHeader title="Monthly spend" description="Rent and utilities paid since move-in" />
          <SimpleBarChart
            data={chart}
            xKey="month"
            stacked
            series={[
              { key: 'rent', name: 'Rent' },
              { key: 'utilities', name: 'Utilities', color: '#ee9f25' },
            ]}
            valueFormatter={formatCurrency}
            yFormatter={formatCompactCurrency}
            height={260}
          />
        </Card>
      </div>

      <Card className="mt-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            tabs={[
              { value: 'All', label: 'All', count: payments.length },
              { value: 'Paid', label: 'Paid', count: paid.length },
              { value: 'Due', label: 'Due', count: due.length },
            ]}
            value={tab}
            onChange={setTab}
          />
          <label className="relative sm:w-64">
            <span className="sr-only">Search payments</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search payments"
              className="h-9 w-full rounded-lg border border-slate-300 pr-3 pl-9 text-sm focus:border-brand-500 focus:ring-3 focus:ring-brand-100 focus:outline-none"
            />
          </label>
        </div>
        <DataTable columns={columns} rows={visible} />
      </Card>

      {paying && <PayRentModal items={chosenItems} onClose={() => setPaying(false)} onPaid={onPaid} />}
    </>
  )
}

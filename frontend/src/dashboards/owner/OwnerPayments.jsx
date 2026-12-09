import { useState } from 'react'
import { AlertTriangle, BellRing, CheckCircle2, Clock, Download, IndianRupee, Percent, Search } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import { SimpleBarChart } from '@/components/charts/Charts'
import Card, { CardHeader } from '@/components/ui/Card'
import StatCard from '@/components/ui/StatCard'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import DataTable from '@/components/ui/DataTable'
import { Select } from '@/components/ui/Field'
import useAsync from '@/hooks/useAsync'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { ownerService } from '@/services/ownerService'
import { pgService } from '@/services/pgService'
import { OWNER_PROPERTY_IDS } from '@/data/owner'
import { downloadCSV, formatCompactCurrency, formatCurrency, formatDate, toISODate } from '@/services/format'

function RecordPaymentModal({ payment, onClose, onSave }) {
  const [method, setMethod] = useState('Cash')
  const [today] = useState(() => toISODate(new Date()))
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Record payment"
      description={`${payment.tenantName} · ${payment.period} · ${formatCurrency(payment.amount)}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="success" icon={CheckCircle2} onClick={() => onSave({ ...payment, status: 'Paid', method, paidOn: today })}>
            Mark as paid
          </Button>
        </>
      }
    >
      <Select label="Received via" value={method} onChange={(e) => setMethod(e.target.value)} options={['Cash', 'UPI', 'Bank transfer', 'Cheque']} />
      <p className="mt-3 text-xs text-slate-500">Use this for payments collected outside PGNest. Online payments will be reconciled automatically in Phase 2.</p>
    </Modal>
  )
}

export default function OwnerPayments() {
  useDocumentTitle('Rent & payments')
  const toast = useToast()
  const [tab, setTab] = useState('All')
  const [property, setProperty] = useState('')
  const [query, setQuery] = useState('')
  const [recording, setRecording] = useState(null)
  const { data, initialLoading, setData } = useAsync(() => ownerService.payments(), [])

  if (initialLoading) return <DashboardSkeleton />

  const { payments, series } = data
  const current = payments.filter((p) => p.period === 'Dec 2026')
  const sum = (list) => list.reduce((s, p) => s + p.amount, 0)
  const collected = sum(current.filter((p) => p.status === 'Paid'))
  const pending = sum(current.filter((p) => p.status === 'Pending'))
  const overdue = sum(payments.filter((p) => p.status === 'Overdue'))
  const rate = Math.round((collected / sum(current)) * 100)

  const q = query.trim().toLowerCase()
  const visible = payments.filter((p) => (tab === 'All' || p.status === tab) && (!property || p.pgId === property) && (!q || p.tenantName.toLowerCase().includes(q) || p.room.includes(q)))

  const remindAll = () => {
    const due = payments.filter((p) => p.status !== 'Paid')
    toast({ title: `Reminders queued for ${due.length} residents`, description: 'They will be delivered once SMS/email is connected.', tone: 'info' })
  }

  const columns = [
    {
      key: 'tenantName',
      header: 'Resident',
      render: (p) => (
        <div>
          <p className="font-medium text-slate-900">{p.tenantName}</p>
          <p className="text-xs text-slate-500">
            {p.pg.name} · Room {p.room}
          </p>
        </div>
      ),
    },
    { key: 'period', header: 'Period' },
    { key: 'dueDate', header: 'Due', render: (p) => formatDate(p.dueDate) },
    { key: 'paidOn', header: 'Paid on', render: (p) => (p.paidOn ? `${formatDate(p.paidOn)} · ${p.method}` : '—') },
    { key: 'amount', header: 'Amount', align: 'right', render: (p) => <span className="font-medium text-slate-900">{formatCurrency(p.amount)}</span> },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (p) =>
        p.status !== 'Paid' ? (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="xs" icon={BellRing} onClick={() => toast({ title: `Reminder queued for ${p.tenantName}`, tone: 'info' })}>
              Remind
            </Button>
            <Button variant="secondary" size="xs" onClick={() => setRecording(p)}>
              Record
            </Button>
          </div>
        ) : null,
    },
  ]

  return (
    <>
      <PageHeader
        title="Rent & payment tracking"
        description="December 2026 collections across all properties."
        actions={
          <>
            <Button variant="outline" icon={BellRing} onClick={remindAll}>
              Remind all due
            </Button>
            <Button
              variant="outline"
              icon={Download}
              onClick={() =>
                downloadCSV(
                  'pgnest-payments.csv',
                  visible.map((p) => ({ ID: p.id, Resident: p.tenantName, Property: p.pg.name, Room: p.room, Period: p.period, Amount: p.amount, Due: p.dueDate, 'Paid on': p.paidOn ?? '', Method: p.method ?? '', Status: p.status })),
                )
              }
            >
              Export
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Collected (Dec)" value={formatCurrency(collected)} icon={IndianRupee} tone="success" />
        <StatCard label="Pending (Dec)" value={formatCurrency(pending)} icon={Clock} tone="warning" hint="Not yet due" />
        <StatCard label="Overdue" value={formatCurrency(overdue)} icon={AlertTriangle} tone="danger" hint={`${payments.filter((p) => p.status === 'Overdue').length} residents`} />
        <StatCard label="Collection rate" value={`${rate}%`} icon={Percent} tone="brand" hint="Of December rent roll" />
      </div>

      <Card className="mt-6">
        <CardHeader title="Collections trend" description="Expected vs collected, last 6 months (all properties)" />
        <SimpleBarChart
          data={series.slice(-6)}
          xKey="month"
          series={[
            { key: 'expected', name: 'Expected', color: '#aedada' },
            { key: 'collected', name: 'Collected' },
          ]}
          valueFormatter={formatCurrency}
          yFormatter={formatCompactCurrency}
          height={260}
        />
      </Card>

      <Card className="mt-6">
        <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <Tabs
            tabs={['All', 'Paid', 'Pending', 'Overdue'].map((s) => ({ value: s, label: s, count: s === 'All' ? payments.length : payments.filter((p) => p.status === s).length }))}
            value={tab}
            onChange={setTab}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select
              aria-label="Filter by property"
              value={property}
              onChange={(e) => setProperty(e.target.value)}
              placeholder="All properties"
              options={OWNER_PROPERTY_IDS.map((id) => ({ value: id, label: pgService.lookup(id).name }))}
              className="sm:w-52"
            />
            <label className="relative sm:w-56">
              <span className="sr-only">Search payments</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Resident or room"
                className="h-10 w-full rounded-lg border border-slate-300 pr-3 pl-9 text-sm focus:border-brand-500 focus:ring-3 focus:ring-brand-100 focus:outline-none"
              />
            </label>
          </div>
        </div>
        <DataTable columns={columns} rows={visible} />
      </Card>

      {recording && (
        <RecordPaymentModal
          payment={recording}
          onClose={() => setRecording(null)}
          onSave={(updated) => {
            setData((d) => ({ ...d, payments: d.payments.map((p) => (p.id === updated.id ? updated : p)) }))
            setRecording(null)
            toast({ title: 'Payment recorded', description: `${formatCurrency(updated.amount)} from ${updated.tenantName} via ${updated.method}.` })
          }}
        />
      )}
    </>
  )
}

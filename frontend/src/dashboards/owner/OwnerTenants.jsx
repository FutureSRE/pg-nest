import { useState } from 'react'
import { BadgeCheck, BellRing, Download, Eye, Mail, Phone, Search, UserRound, Users } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card from '@/components/ui/Card'
import StatCard from '@/components/ui/StatCard'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import Modal from '@/components/ui/Modal'
import DataTable from '@/components/ui/DataTable'
import Pagination from '@/components/ui/Pagination'
import EmptyState from '@/components/ui/EmptyState'
import { Select } from '@/components/ui/Field'
import useAsync from '@/hooks/useAsync'
import usePagination from '@/hooks/usePagination'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { ownerService } from '@/services/ownerService'
import { pgService } from '@/services/pgService'
import { OWNER_PROPERTY_IDS } from '@/data/owner'
import { ROOM_TYPES } from '@/data/amenities'
import { downloadCSV, formatCurrency, formatDate } from '@/services/format'

const STATUSES = ['All', 'Active', 'Notice period', 'Moved out']

export default function OwnerTenants() {
  useDocumentTitle('Tenants')
  const toast = useToast()
  const [tab, setTab] = useState('All')
  const [query, setQuery] = useState('')
  const [property, setProperty] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const { data: tenants, initialLoading, setData } = useAsync(() => ownerService.tenants(), [])

  const q = query.trim().toLowerCase()
  const filtered = (tenants ?? []).filter(
    (t) =>
      (tab === 'All' || t.status === tab) &&
      (!property || t.pgId === property) &&
      (!q || t.name.toLowerCase().includes(q) || t.room.includes(q) || t.phone.replace(/\s/g, '').includes(q.replace(/\s/g, ''))),
  )
  const pagination = usePagination(filtered, 8)

  if (initialLoading) return <DashboardSkeleton />

  const selected = tenants.find((t) => t.id === selectedId)
  const active = tenants.filter((t) => t.status !== 'Moved out')

  const remind = (t) => toast({ title: `Reminder queued for ${t.name}`, description: 'SMS and email reminders will be sent once notifications are connected.', tone: 'info' })
  const verifyKyc = (t) => {
    setData((list) => list.map((x) => (x.id === t.id ? { ...x, kyc: 'Verified' } : x)))
    toast({ title: `KYC verified for ${t.name}` })
  }

  const exportCSV = () =>
    downloadCSV(
      'pgnest-tenants.csv',
      filtered.map((t) => ({ Name: t.name, Phone: t.phone, Email: t.email, Property: t.pg.name, Room: t.room, Bed: t.bed, Rent: t.rent, 'Move-in': t.moveIn, Status: t.status, 'Rent status': t.rentStatus, KYC: t.kyc })),
    )

  const columns = [
    {
      key: 'name',
      header: 'Tenant',
      render: (t) => (
        <div className="flex items-center gap-3">
          <Avatar name={t.name} size="sm" />
          <div>
            <p className="font-medium text-slate-900">{t.name}</p>
            <p className="text-xs text-slate-500">{t.phone}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'pg',
      header: 'Property / room',
      render: (t) => (
        <div>
          <p className="text-slate-900">{t.pg.name}</p>
          <p className="text-xs text-slate-500">
            Room {t.room} · Bed {t.bed}
          </p>
        </div>
      ),
    },
    { key: 'rent', header: 'Rent', align: 'right', render: (t) => formatCurrency(t.rent) },
    { key: 'moveIn', header: 'Move-in', render: (t) => formatDate(t.moveIn) },
    { key: 'rentStatus', header: 'Rent', render: (t) => <StatusBadge status={t.rentStatus} /> },
    { key: 'kyc', header: 'KYC', render: (t) => <StatusBadge status={t.kyc} /> },
    { key: 'status', header: 'Status', render: (t) => <StatusBadge status={t.status} /> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (t) => (
        <Button variant="ghost" size="xs" icon={Eye} onClick={() => setSelectedId(t.id)}>
          View
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Tenant management"
        description="Residents across all your properties."
        actions={
          <Button variant="outline" icon={Download} onClick={exportCSV} disabled={!filtered.length}>
            Export CSV
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Current residents" value={active.length} icon={Users} tone="brand" />
        <StatCard label="On notice" value={tenants.filter((t) => t.status === 'Notice period').length} icon={UserRound} tone="warning" hint="Beds opening soon" />
        <StatCard label="Rent overdue" value={tenants.filter((t) => t.rentStatus === 'Overdue').length} icon={BellRing} tone="danger" />
        <StatCard label="KYC pending" value={tenants.filter((t) => t.kyc === 'Pending').length} icon={BadgeCheck} tone="info" />
      </div>

      <Card className="mt-6">
        <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <Tabs tabs={STATUSES.map((s) => ({ value: s, label: s, count: s === 'All' ? tenants.length : tenants.filter((t) => t.status === s).length }))} value={tab} onChange={setTab} />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select
              aria-label="Filter by property"
              value={property}
              onChange={(e) => setProperty(e.target.value)}
              placeholder="All properties"
              options={OWNER_PROPERTY_IDS.map((id) => ({ value: id, label: pgService.lookup(id).name }))}
              className="sm:w-52"
            />
            <label className="relative sm:w-60">
              <span className="sr-only">Search tenants</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Name, room or phone"
                className="h-10 w-full rounded-lg border border-slate-300 pr-3 pl-9 text-sm focus:border-brand-500 focus:ring-3 focus:ring-brand-100 focus:outline-none"
              />
            </label>
          </div>
        </div>
        <DataTable columns={columns} rows={pagination.pageItems} empty={<EmptyState icon={Users} title="No tenants found" description="Try another filter or search term." />} />
        <Pagination {...pagination} onChange={pagination.setPage} />
      </Card>

      {selected && (
        <Modal
          open
          onClose={() => setSelectedId(null)}
          title={selected.name}
          description={`${selected.pg.name} · Room ${selected.room}, Bed ${selected.bed}`}
          footer={
            <>
              {selected.kyc !== 'Verified' && (
                <Button variant="outline" icon={BadgeCheck} onClick={() => verifyKyc(selected)}>
                  Mark KYC verified
                </Button>
              )}
              {selected.rentStatus !== 'Paid' && (
                <Button variant="secondary" icon={BellRing} onClick={() => remind(selected)}>
                  Send rent reminder
                </Button>
              )}
              <Button onClick={() => setSelectedId(null)}>Close</Button>
            </>
          }
        >
          <div className="flex items-center gap-4">
            <Avatar name={selected.name} size="lg" />
            <div className="space-y-1 text-sm">
              <p className="flex items-center gap-2 text-slate-700">
                <Phone className="size-4 text-slate-400" /> {selected.phone}
              </p>
              <p className="flex items-center gap-2 text-slate-700">
                <Mail className="size-4 text-slate-400" /> {selected.email}
              </p>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-sm">
            {[
              ['Room type', ROOM_TYPES[selected.roomType]],
              ['Monthly rent', formatCurrency(selected.rent)],
              ['Move-in', formatDate(selected.moveIn)],
              ['Status', <StatusBadge key="s" status={selected.status} />],
              ['Rent status', <StatusBadge key="r" status={selected.rentStatus} />],
              ['KYC', <StatusBadge key="k" status={selected.kyc} />],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-slate-500">{k}</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}
    </>
  )
}

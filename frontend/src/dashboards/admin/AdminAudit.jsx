import { useState } from 'react'
import { Download, ScrollText, Search } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card from '@/components/ui/Card'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import Modal from '@/components/ui/Modal'
import DataTable from '@/components/ui/DataTable'
import Pagination from '@/components/ui/Pagination'
import EmptyState from '@/components/ui/EmptyState'
import { Select } from '@/components/ui/Field'
import useAsync from '@/hooks/useAsync'
import usePagination from '@/hooks/usePagination'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { adminService } from '@/services/adminService'
import { downloadCSV, formatDateTime, formatRelativeTime } from '@/services/format'

const CATEGORIES = [
  { value: 'auth', label: 'Authentication' },
  { value: 'verification', label: 'Verification' },
  { value: 'listing', label: 'Listings' },
  { value: 'user', label: 'Users' },
  { value: 'payment', label: 'Payments' },
  { value: 'system', label: 'System' },
]
const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.value, c.label]))

export default function AdminAudit() {
  useDocumentTitle('Audit activity')
  const [severity, setSeverity] = useState('all')
  const [category, setCategory] = useState('')
  const [actorRole, setActorRole] = useState('')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const { data: logs, initialLoading } = useAsync(() => adminService.auditLogs(), [])

  const q = query.trim().toLowerCase()
  const filtered = (logs ?? []).filter(
    (l) =>
      (severity === 'all' || l.severity === severity) &&
      (!category || l.category === category) &&
      (!actorRole || l.actorRole === actorRole) &&
      (!q || l.action.toLowerCase().includes(q) || l.actor.toLowerCase().includes(q) || l.target.toLowerCase().includes(q)),
  )
  const pagination = usePagination(filtered, 12)

  if (initialLoading) return <DashboardSkeleton />

  const columns = [
    {
      key: 'timestamp',
      header: 'Time',
      render: (l) => (
        <div>
          <p className="text-slate-900">{formatRelativeTime(l.timestamp)}</p>
          <p className="text-xs text-slate-500">{formatDateTime(l.timestamp)}</p>
        </div>
      ),
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (l) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={l.actor} size="xs" />
          <div>
            <p className="text-slate-900">{l.actor}</p>
            <p className="text-xs text-slate-500">{l.actorRole}</p>
          </div>
        </div>
      ),
    },
    { key: 'action', header: 'Action', render: (l) => <span className="font-medium text-slate-900">{l.action}</span> },
    { key: 'target', header: 'Target', className: 'max-w-xs truncate', render: (l) => l.target },
    { key: 'category', header: 'Category', render: (l) => <Badge tone="neutral">{CATEGORY_LABEL[l.category]}</Badge> },
    { key: 'severity', header: 'Severity', render: (l) => <StatusBadge status={l.severity} /> },
  ]

  return (
    <>
      <PageHeader
        title="Audit activity"
        description="A tamper-evident trail of sensitive actions across the platform."
        actions={
          <Button
            variant="outline"
            icon={Download}
            onClick={() =>
              downloadCSV(
                'pgnest-audit-log.csv',
                filtered.map((l) => ({ id: l.id, timestamp: l.timestamp, actor: l.actor, role: l.actorRole, action: l.action, target: l.target, category: l.category, severity: l.severity, ip: l.ip })),
              )
            }
          >
            Export
          </Button>
        }
      />

      <Card>
        <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <Tabs
            tabs={[
              { value: 'all', label: 'All', count: logs.length },
              { value: 'critical', label: 'Critical', count: logs.filter((l) => l.severity === 'critical').length },
              { value: 'warning', label: 'Warning', count: logs.filter((l) => l.severity === 'warning').length },
              { value: 'info', label: 'Info', count: logs.filter((l) => l.severity === 'info').length },
            ]}
            value={severity}
            onChange={setSeverity}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="All categories" options={CATEGORIES} className="sm:w-44" />
            <Select aria-label="Actor role" value={actorRole} onChange={(e) => setActorRole(e.target.value)} placeholder="All actors" options={['Admin', 'Owner', 'Tenant', 'System']} className="sm:w-36" />
            <label className="relative sm:w-56">
              <span className="sr-only">Search audit log</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search actions"
                className="h-10 w-full rounded-lg border border-slate-300 pr-3 pl-9 text-sm focus:border-brand-500 focus:ring-3 focus:ring-brand-100 focus:outline-none"
              />
            </label>
          </div>
        </div>
        <DataTable columns={columns} rows={pagination.pageItems} onRowClick={setSelected} dense empty={<EmptyState icon={ScrollText} title="No events match these filters" />} />
        <Pagination {...pagination} onChange={pagination.setPage} />
      </Card>

      {selected && (
        <Modal open onClose={() => setSelected(null)} title={selected.action} description={`${selected.id} · ${formatDateTime(selected.timestamp)}`}>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            {[
              ['Actor', `${selected.actor} (${selected.actorRole})`],
              ['Category', CATEGORY_LABEL[selected.category]],
              ['Severity', <StatusBadge key="s" status={selected.severity} />],
              ['Source IP', selected.ip],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-slate-500">{k}</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{v}</dd>
              </div>
            ))}
            <div className="col-span-2">
              <dt className="text-slate-500">Target</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{selected.target}</dd>
            </div>
          </dl>
          <pre className="mt-5 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">
            {JSON.stringify({ id: selected.id, event: selected.action, actor: selected.actor, role: selected.actorRole, target: selected.target, severity: selected.severity, at: selected.timestamp }, null, 2)}
          </pre>
        </Modal>
      )}
    </>
  )
}

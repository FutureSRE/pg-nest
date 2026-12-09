import { useState } from 'react'
import { Ban, Download, RotateCcw, Search, UserPlus, Users } from 'lucide-react'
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
import { Input, Select } from '@/components/ui/Field'
import useAsync from '@/hooks/useAsync'
import usePagination from '@/hooks/usePagination'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { adminService } from '@/services/adminService'
import { CITY_NAMES } from '@/data/cities'
import { downloadCSV, formatDate, toISODate } from '@/services/format'

const ROLE_TONES = { Tenant: 'neutral', Owner: 'brand', Admin: 'purple' }

function InviteModal({ onClose, onInvite }) {
  const [form, setForm] = useState({ name: '', email: '', role: 'Admin', city: CITY_NAMES[0] })
  const [errors, setErrors] = useState({})
  const [today] = useState(() => toISODate(new Date()))

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Enter a name'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email'
    setErrors(next)
    if (Object.keys(next).length) return
    onInvite({ ...form, id: `usr-${Date.now().toString(36)}`, joined: today, lastActive: 'Invited', bookings: 0, status: 'Pending' })
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Invite a user"
      description="They'll receive an email invitation once email delivery is connected."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="invite-user" icon={UserPlus}>
            Send invite
          </Button>
        </>
      }
    >
      <form id="invite-user" onSubmit={submit} className="space-y-4" noValidate>
        <Input label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
        <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
        <div className="grid grid-cols-2 gap-4">
          <Select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} options={['Admin', 'Owner', 'Tenant']} />
          <Select label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} options={CITY_NAMES} />
        </div>
      </form>
    </Modal>
  )
}

export default function AdminUsers() {
  useDocumentTitle('User management')
  const toast = useToast()
  const [tab, setTab] = useState('All')
  const [role, setRole] = useState('')
  const [query, setQuery] = useState('')
  const [inviting, setInviting] = useState(false)
  const [confirming, setConfirming] = useState(null)
  const { data: users, initialLoading, setData } = useAsync(() => adminService.users(), [])

  const q = query.trim().toLowerCase()
  const filtered = (users ?? []).filter((u) => (tab === 'All' || u.status === tab) && (!role || u.role === role) && (!q || u.name.toLowerCase().includes(q) || u.email.includes(q)))
  const pagination = usePagination(filtered, 10)

  if (initialLoading) return <DashboardSkeleton />

  const setStatus = (user, status) => {
    setData((list) => list.map((u) => (u.id === user.id ? { ...u, status } : u)))
    toast({ title: status === 'Suspended' ? `${user.name} suspended` : `${user.name} re-activated`, description: 'Action recorded in the audit log (demo).', tone: status === 'Suspended' ? 'warning' : 'success' })
    setConfirming(null)
  }

  const columns = [
    {
      key: 'name',
      header: 'User',
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar name={u.name} size="sm" />
          <div>
            <p className="font-medium text-slate-900">{u.name}</p>
            <p className="text-xs text-slate-500">{u.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'role', header: 'Role', render: (u) => <Badge tone={ROLE_TONES[u.role]}>{u.role}</Badge> },
    { key: 'city', header: 'City' },
    { key: 'joined', header: 'Joined', render: (u) => formatDate(u.joined) },
    { key: 'lastActive', header: 'Last active' },
    { key: 'status', header: 'Status', render: (u) => <StatusBadge status={u.status} /> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (u) =>
        u.role === 'Admin' ? null : u.status === 'Suspended' ? (
          <Button variant="ghost" size="xs" icon={RotateCcw} onClick={() => setStatus(u, 'Active')}>
            Activate
          </Button>
        ) : (
          <Button variant="ghost" size="xs" icon={Ban} className="text-rose-600 hover:bg-rose-50" onClick={() => setConfirming(u)}>
            Suspend
          </Button>
        ),
    },
  ]

  return (
    <>
      <PageHeader
        title="User management"
        description={`${users.length} users shown from a sample of the platform's 72,480 accounts.`}
        actions={
          <>
            <Button
              variant="outline"
              icon={Download}
              onClick={() => downloadCSV('pgnest-users.csv', filtered.map(({ id, name, email, role: r, city, joined, status }) => ({ id, name, email, role: r, city, joined, status })))}
            >
              Export
            </Button>
            <Button icon={UserPlus} onClick={() => setInviting(true)}>
              Invite user
            </Button>
          </>
        }
      />

      <Card>
        <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <Tabs tabs={['All', 'Active', 'Pending', 'Suspended'].map((s) => ({ value: s, label: s, count: s === 'All' ? users.length : users.filter((u) => u.status === s).length }))} value={tab} onChange={setTab} />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select aria-label="Filter by role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="All roles" options={['Tenant', 'Owner', 'Admin']} className="sm:w-40" />
            <label className="relative sm:w-64">
              <span className="sr-only">Search users</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name or email"
                className="h-10 w-full rounded-lg border border-slate-300 pr-3 pl-9 text-sm focus:border-brand-500 focus:ring-3 focus:ring-brand-100 focus:outline-none"
              />
            </label>
          </div>
        </div>
        <DataTable columns={columns} rows={pagination.pageItems} empty={<EmptyState icon={Users} title="No users found" />} />
        <Pagination {...pagination} onChange={pagination.setPage} />
      </Card>

      {inviting && (
        <InviteModal
          onClose={() => setInviting(false)}
          onInvite={(user) => {
            setData((list) => [user, ...list])
            setInviting(false)
            toast({ title: `Invitation created for ${user.email}`, description: 'No email was sent in demo mode.', tone: 'info' })
          }}
        />
      )}

      {confirming && (
        <Modal
          open
          onClose={() => setConfirming(null)}
          size="sm"
          title={`Suspend ${confirming.name}?`}
          description="They won't be able to sign in or make bookings until re-activated."
          footer={
            <>
              <Button variant="ghost" onClick={() => setConfirming(null)}>
                Cancel
              </Button>
              <Button variant="danger" icon={Ban} onClick={() => setStatus(confirming, 'Suspended')}>
                Suspend user
              </Button>
            </>
          }
        >
          <p className="text-sm text-slate-600">This action is logged in the audit trail. Active bookings are not cancelled automatically.</p>
        </Modal>
      )}
    </>
  )
}

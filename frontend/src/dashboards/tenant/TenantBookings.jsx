import { useState } from 'react'
import { Link } from 'react-router'
import { CalendarPlus, Eye, History } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import PGImage from '@/components/common/PGImage'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card from '@/components/ui/Card'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'
import DataTable from '@/components/ui/DataTable'
import EmptyState from '@/components/ui/EmptyState'
import useAsync from '@/hooks/useAsync'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { tenantService } from '@/services/tenantService'
import { bookingService } from '@/services/bookingService'
import { ROOM_TYPES } from '@/data/amenities'
import { formatCurrency, formatDate } from '@/services/format'

const STATUSES = ['All', 'Active', 'Pending', 'Completed', 'Cancelled']

export default function TenantBookings() {
  useDocumentTitle('Booking history')
  const toast = useToast()
  const [tab, setTab] = useState('All')
  const [selected, setSelected] = useState(null)
  const { data: bookings, initialLoading, setData } = useAsync(() => tenantService.bookings(), [])

  if (initialLoading) return <DashboardSkeleton />

  const visible = tab === 'All' ? bookings : bookings.filter((b) => b.status === tab)

  const cancel = async (booking) => {
    await bookingService.cancelDemo(booking.id)
    setData((list) => list.map((b) => (b.id === booking.id ? { ...b, status: 'Cancelled' } : b)))
    setSelected(null)
    toast({ title: `Booking ${booking.id} cancelled`, description: 'Demo mode: no refund is processed.' })
  }

  const columns = [
    { key: 'id', header: 'Booking', render: (b) => <span className="font-medium text-slate-900">{b.id}</span> },
    {
      key: 'pg',
      header: 'Property',
      render: (b) => (
        <div>
          <p className="font-medium text-slate-900">{b.pg?.name}</p>
          <p className="text-xs text-slate-500">{b.pg?.city}</p>
        </div>
      ),
    },
    { key: 'roomType', header: 'Room', render: (b) => ROOM_TYPES[b.roomType] },
    { key: 'moveIn', header: 'Move-in', render: (b) => formatDate(b.moveIn) },
    { key: 'duration', header: 'Duration', render: (b) => `${b.duration} months` },
    { key: 'monthlyRent', header: 'Rent', align: 'right', render: (b) => `${formatCurrency(b.monthlyRent)}/mo` },
    {
      key: 'status',
      header: 'Status',
      render: (b) => (
        <div className="flex items-center gap-1.5">
          <StatusBadge status={b.status} />
          {b.demo && <Badge tone="info">New</Badge>}
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (b) => (
        <Button variant="ghost" size="xs" icon={Eye} onClick={() => setSelected(b)}>
          View
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Booking history"
        description="Track your current stay, pending requests and past bookings."
        actions={
          <Button to="/pgs" icon={CalendarPlus}>
            New booking
          </Button>
        }
      />
      <Card>
        <Tabs
          tabs={STATUSES.map((s) => ({ value: s, label: s, count: s === 'All' ? bookings.length : bookings.filter((b) => b.status === s).length }))}
          value={tab}
          onChange={setTab}
          className="mb-4"
        />
        <DataTable
          columns={columns}
          rows={visible}
          empty={
            <EmptyState
              icon={History}
              title={`No ${tab === 'All' ? '' : tab.toLowerCase()} bookings`}
              description="Bookings you make on PGNest will appear here."
              action={<Button to="/pgs">Find a PG</Button>}
            />
          }
        />
      </Card>

      {selected && (
        <Modal
          open
          onClose={() => setSelected(null)}
          title={`Booking ${selected.id}`}
          description={`Booked on ${formatDate(selected.bookedOn)}`}
          footer={
            <>
              {selected.status === 'Pending' && (
                <Button variant="danger-outline" onClick={() => cancel(selected)}>
                  Cancel request
                </Button>
              )}
              <Button to={`/pgs/${selected.pgId}`} variant="outline">
                View property
              </Button>
              <Button onClick={() => setSelected(null)}>Close</Button>
            </>
          }
        >
          <div className="flex items-center gap-4">
            <PGImage hue={selected.pg?.hue} className="size-20 shrink-0 rounded-xl" />
            <div>
              <Link to={`/pgs/${selected.pgId}`} className="font-semibold text-slate-900 hover:text-brand-700">
                {selected.pg?.name}
              </Link>
              <p className="text-sm text-slate-500">
                {selected.pg?.locality}, {selected.pg?.city}
              </p>
              <StatusBadge status={selected.status} className="mt-2" />
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-sm">
            {[
              ['Room type', ROOM_TYPES[selected.roomType]],
              ['Monthly rent', formatCurrency(selected.monthlyRent)],
              ['Move-in', formatDate(selected.moveIn)],
              ['Duration', `${selected.duration} months`],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-slate-500">{k}</dt>
                <dd className="font-medium text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
          {selected.demo && <p className="mt-4 text-xs text-slate-500">This request was created in this browser during the demo.</p>}
        </Modal>
      )}
    </>
  )
}

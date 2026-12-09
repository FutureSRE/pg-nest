import { useState } from 'react'
import { CalendarCheck, Check, Mail, Phone, X } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card from '@/components/ui/Card'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import Modal from '@/components/ui/Modal'
import DataTable from '@/components/ui/DataTable'
import EmptyState from '@/components/ui/EmptyState'
import { Select, Textarea } from '@/components/ui/Field'
import useAsync from '@/hooks/useAsync'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { ownerService } from '@/services/ownerService'
import { ROOM_TYPES } from '@/data/amenities'
import { formatCurrency, formatDate } from '@/services/format'

const TABS = ['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'All']
const REJECT_REASONS = ['No beds available for these dates', 'Stay duration below minimum', 'Profile does not match PG type', 'Incomplete details', 'Other']

function RejectModal({ booking, onClose, onConfirm }) {
  const [reason, setReason] = useState(REJECT_REASONS[0])
  const [note, setNote] = useState('')
  return (
    <Modal
      open
      onClose={onClose}
      title={`Reject ${booking.tenantName}'s request?`}
      description="The resident will see the reason you choose."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => onConfirm(note ? `${reason}: ${note}` : reason)}>
            Reject request
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} options={REJECT_REASONS} />
        <Textarea label="Message to resident (optional)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
    </Modal>
  )
}

export default function OwnerBookings() {
  useDocumentTitle('Booking management')
  const toast = useToast()
  const [tab, setTab] = useState('Pending')
  const [rejecting, setRejecting] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const { data: bookings, initialLoading, setData } = useAsync(() => ownerService.bookings(), [])

  if (initialLoading) return <DashboardSkeleton />

  const visible = tab === 'All' ? bookings : bookings.filter((b) => b.status === tab)

  const update = async (booking, status, note) => {
    setBusyId(booking.id)
    await ownerService.updateBooking(booking.id, status)
    setData((list) => list.map((b) => (b.id === booking.id ? { ...b, status, note: note ?? b.note } : b)))
    setBusyId(null)
    toast({
      title: status === 'Confirmed' ? `Booking ${booking.id} confirmed` : `Booking ${booking.id} rejected`,
      description: `${booking.tenantName} will be notified once messaging is connected.`,
      tone: status === 'Confirmed' ? 'success' : 'info',
    })
  }

  const columns = [
    { key: 'id', header: 'Booking', render: (b) => <span className="font-medium text-slate-900">{b.id}</span> },
    {
      key: 'tenantName',
      header: 'Resident',
      render: (b) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={b.tenantName} size="xs" />
          {b.tenantName}
        </div>
      ),
    },
    { key: 'pg', header: 'Property', render: (b) => b.pg.name },
    { key: 'roomType', header: 'Room', render: (b) => ROOM_TYPES[b.roomType] },
    { key: 'moveIn', header: 'Move-in', render: (b) => formatDate(b.moveIn) },
    { key: 'amount', header: 'Rent', align: 'right', render: (b) => formatCurrency(b.amount) },
    { key: 'status', header: 'Status', render: (b) => <StatusBadge status={b.status} /> },
    { key: 'note', header: 'Note', className: 'max-w-xs truncate text-slate-500', render: (b) => b.note || '—' },
  ]

  return (
    <>
      <PageHeader title="Booking management" description="Review new requests and keep track of confirmed move-ins." />

      <Tabs
        tabs={TABS.map((s) => ({ value: s, label: s, count: s === 'All' ? bookings.length : bookings.filter((b) => b.status === s).length }))}
        value={tab}
        onChange={setTab}
        className="mb-5"
      />

      {tab === 'Pending' ? (
        visible.length === 0 ? (
          <Card>
            <EmptyState icon={CalendarCheck} title="No pending requests" description="New booking requests will appear here for your review." />
          </Card>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {visible.map((b) => (
              <Card key={b.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={b.tenantName} />
                    <div>
                      <p className="font-semibold text-slate-900">{b.tenantName}</p>
                      <p className="text-xs text-slate-500">
                        {b.id} · requested {formatDate(b.requestedOn)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-4">
                  {[
                    ['Property', b.pg.name],
                    ['Room', ROOM_TYPES[b.roomType]],
                    ['Move-in', formatDate(b.moveIn)],
                    ['Stay', `${b.duration} months`],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs text-slate-500">{k}</dt>
                      <dd className="font-medium text-slate-900">{v}</dd>
                    </div>
                  ))}
                </dl>
                {b.note && <p className="mt-3 text-sm text-slate-600 italic">“{b.note}”</p>}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Phone className="size-3.5" /> {b.phone}
                    </span>
                    <span className="hidden items-center gap-1 sm:flex">
                      <Mail className="size-3.5" /> {b.email}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="danger-outline" size="sm" icon={X} onClick={() => setRejecting(b)} disabled={busyId === b.id}>
                      Reject
                    </Button>
                    <Button variant="success" size="sm" icon={Check} onClick={() => update(b, 'Confirmed')} loading={busyId === b.id}>
                      Approve
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : (
        <Card>
          <DataTable columns={columns} rows={visible} empty={<EmptyState icon={CalendarCheck} title={`No ${tab.toLowerCase()} bookings`} />} />
        </Card>
      )}

      {rejecting && (
        <RejectModal
          booking={rejecting}
          onClose={() => setRejecting(null)}
          onConfirm={(note) => {
            update(rejecting, 'Rejected', note)
            setRejecting(null)
          }}
        />
      )}
    </>
  )
}

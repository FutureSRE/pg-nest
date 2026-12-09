import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { BedDouble, BedSingle, CheckCircle2, Hammer, Plus, UserRound } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card from '@/components/ui/Card'
import StatCard from '@/components/ui/StatCard'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import EmptyState from '@/components/ui/EmptyState'
import { Input, Select } from '@/components/ui/Field'
import { cx } from '@/components/ui/cx'
import useAsync from '@/hooks/useAsync'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { ownerService } from '@/services/ownerService'
import { pgService } from '@/services/pgService'
import { OWNER_PROPERTY_IDS } from '@/data/owner'
import { ROOM_TYPES } from '@/data/amenities'
import { formatCurrency } from '@/services/format'

const BED_STYLES = {
  Occupied: 'border-brand-200 bg-brand-50 text-brand-800',
  Vacant: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Maintenance: 'border-amber-200 bg-amber-50 text-amber-800',
}
const BEDS_PER_TYPE = { single: 1, double: 2, triple: 3 }

function BedModal({ bed, room, onClose, onSave }) {
  const [status, setStatus] = useState(bed.status)
  const [occupant, setOccupant] = useState(bed.occupant ?? '')
  const invalid = status === 'Occupied' && occupant.trim().length < 2

  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title={`Room ${room.number} · ${bed.label}`}
      description={`${ROOM_TYPES[room.type]} · ${formatCurrency(room.rent)}/mo`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={invalid} onClick={() => onSave({ ...bed, status, occupant: status === 'Occupied' ? occupant.trim() : null })}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {[
            ['Vacant', CheckCircle2],
            ['Occupied', UserRound],
            ['Maintenance', Hammer],
          ].map(([value, Icon]) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatus(value)}
              aria-pressed={status === value}
              className={cx('flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs font-medium transition', status === value ? BED_STYLES[value] + ' ring-3 ring-brand-100' : 'border-slate-200 text-slate-600')}
            >
              <Icon className="size-5" />
              {value}
            </button>
          ))}
        </div>
        {status === 'Occupied' && <Input label="Resident name" value={occupant} onChange={(e) => setOccupant(e.target.value)} error={invalid ? 'Enter the resident name' : undefined} />}
        {status === 'Maintenance' && <p className="text-sm text-slate-500">The bed will be hidden from availability until marked vacant.</p>}
      </div>
    </Modal>
  )
}

function AddRoomModal({ rooms, pg, onClose, onAdd }) {
  const floors = [...new Set(rooms.map((r) => r.floor))]
  const nextFloor = floors.length ? Math.max(...floors) : 1
  const [form, setForm] = useState({ number: '', floor: String(nextFloor), type: pg.roomTypes[0].type })
  const taken = rooms.some((r) => r.number === form.number.trim())
  const invalid = !form.number.trim() || taken

  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Add a room"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={invalid}
            onClick={() => {
              const number = form.number.trim()
              const rt = pg.roomTypes.find((r) => r.type === form.type)
              onAdd({
                id: `${pg.id}-${number}`,
                number,
                floor: Number(form.floor),
                type: form.type,
                rent: rt.price,
                beds: Array.from({ length: BEDS_PER_TYPE[form.type] }, (_, i) => ({ id: `${pg.id}-${number}-${i}`, label: `Bed ${String.fromCharCode(65 + i)}`, status: 'Vacant', occupant: null })),
              })
            }}
          >
            Add room
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input label="Room number" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} error={taken ? 'This room number already exists' : undefined} placeholder="e.g. 507" />
        <Select label="Floor" value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} options={Array.from({ length: nextFloor + 1 }, (_, i) => ({ value: String(i + 1), label: `Floor ${i + 1}` }))} />
        <Select label="Room type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} options={pg.roomTypes.map((r) => ({ value: r.type, label: `${ROOM_TYPES[r.type]} · ${formatCurrency(r.price)}` }))} />
      </div>
    </Modal>
  )
}

export default function OwnerRooms() {
  useDocumentTitle('Rooms & beds')
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const pgId = OWNER_PROPERTY_IDS.includes(searchParams.get('pg')) ? searchParams.get('pg') : OWNER_PROPERTY_IDS[0]
  const pg = pgService.lookup(pgId)
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('')
  const [editing, setEditing] = useState(null)
  const [addingRoom, setAddingRoom] = useState(false)
  const { data: rooms, initialLoading, loading, setData } = useAsync(() => ownerService.rooms(pgId), [pgId])

  if (initialLoading) return <DashboardSkeleton />

  const beds = rooms.flatMap((r) => r.beds)
  const count = (s) => beds.filter((b) => b.status === s).length
  const visibleRooms = rooms
    .filter((r) => !typeFilter || r.type === typeFilter)
    .filter((r) => statusFilter === 'All' || r.beds.some((b) => b.status === statusFilter))
  const floors = [...new Set(visibleRooms.map((r) => r.floor))].sort((a, b) => a - b)

  const saveBed = (updated) => {
    setData((list) => list.map((r) => (r.id === editing.room.id ? { ...r, beds: r.beds.map((b) => (b.id === updated.id ? updated : b)) } : r)))
    toast({ title: `Room ${editing.room.number} · ${updated.label} updated`, description: `Status set to ${updated.status.toLowerCase()}.` })
    setEditing(null)
  }

  return (
    <>
      <PageHeader
        title="Rooms & beds"
        description="Bed-level view of occupancy. Click a bed to update its status."
        actions={
          <>
            <Select
              aria-label="Choose property"
              value={pgId}
              onChange={(e) => {
                setStatusFilter('All')
                setTypeFilter('')
                setSearchParams({ pg: e.target.value })
              }}
              options={OWNER_PROPERTY_IDS.map((id) => ({ value: id, label: pgService.lookup(id).name }))}
              className="w-60"
            />
            <Button icon={Plus} onClick={() => setAddingRoom(true)}>
              Add room
            </Button>
          </>
        }
      />

      <div className={cx('grid grid-cols-2 gap-3 transition-opacity sm:gap-4 xl:grid-cols-4', loading && 'opacity-60')}>
        <StatCard label="Rooms" value={rooms.length} icon={BedDouble} tone="brand" hint={`${beds.length} beds in total`} />
        <StatCard label="Occupied beds" value={count('Occupied')} icon={UserRound} tone="info" hint={`${Math.round((count('Occupied') / beds.length) * 100)}% occupancy`} />
        <StatCard label="Vacant beds" value={count('Vacant')} icon={BedSingle} tone="success" hint="Ready for booking" />
        <StatCard label="Under maintenance" value={count('Maintenance')} icon={Hammer} tone="warning" />
      </div>

      <Card className="mt-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs tabs={['All', 'Vacant', 'Occupied', 'Maintenance'].map((s) => ({ value: s, label: s }))} value={statusFilter} onChange={setStatusFilter} />
          <Select
            aria-label="Room type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            placeholder="All room types"
            options={pg.roomTypes.map((r) => ({ value: r.type, label: ROOM_TYPES[r.type] }))}
            className="sm:w-48"
          />
        </div>

        {visibleRooms.length === 0 ? (
          <EmptyState icon={BedDouble} title="No rooms match these filters" />
        ) : (
          <div className={cx('space-y-8 transition-opacity', loading && 'opacity-60')}>
            {floors.map((floor) => (
              <section key={floor}>
                <h3 className="mb-3 text-sm font-semibold text-slate-500">Floor {floor}</h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                  {visibleRooms
                    .filter((r) => r.floor === floor)
                    .map((room) => (
                      <div key={room.id} className="rounded-xl border border-slate-200 p-4">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-slate-900">Room {room.number}</p>
                          <span className="text-xs text-slate-500">{formatCurrency(room.rent)}</span>
                        </div>
                        <p className="text-xs text-slate-500">{ROOM_TYPES[room.type]}</p>
                        <div className="mt-3 grid gap-2">
                          {room.beds.map((bed) => (
                            <button
                              key={bed.id}
                              type="button"
                              onClick={() => setEditing({ bed, room })}
                              className={cx('flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition hover:shadow-sm', BED_STYLES[bed.status])}
                            >
                              <span className="font-medium">{bed.label}</span>
                              <span className="truncate">{bed.occupant ?? bed.status}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
          {Object.keys(BED_STYLES).map((s) => (
            <StatusBadge key={s} status={s} />
          ))}
        </div>
      </Card>

      {editing && <BedModal bed={editing.bed} room={editing.room} onClose={() => setEditing(null)} onSave={saveBed} />}
      {addingRoom && (
        <AddRoomModal
          rooms={rooms}
          pg={pg}
          onClose={() => setAddingRoom(false)}
          onAdd={(room) => {
            setData((list) => [...list, room])
            setAddingRoom(false)
            toast({ title: `Room ${room.number} added`, description: `${room.beds.length} vacant beds are now available.` })
          }}
        />
      )}
    </>
  )
}

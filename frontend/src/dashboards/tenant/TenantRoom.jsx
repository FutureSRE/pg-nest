import { useState } from 'react'
import { BedDouble, Check, Download, ExternalLink, FileSignature, LogOut, MapPin, Phone, ShieldCheck, Utensils } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import PGImage from '@/components/common/PGImage'
import { AmenityGrid } from '@/components/common/Amenity'
import StatusBadge from '@/components/common/StatusBadge'
import DemoNotice from '@/components/common/DemoNotice'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card, { CardHeader } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import Modal from '@/components/ui/Modal'
import ProgressBar from '@/components/ui/ProgressBar'
import { Input, Select, Textarea } from '@/components/ui/Field'
import useAsync from '@/hooks/useAsync'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { tenantService } from '@/services/tenantService'
import { ROOM_TYPES } from '@/data/amenities'
import { formatCurrency, formatDate, toISODate } from '@/services/format'

function NoticeModal({ stay, onClose, onSubmit }) {
  const [minDate] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + parseInt(stay.noticePeriod, 10))
    return toISODate(d)
  })
  const [form, setForm] = useState({ date: minDate, reason: 'Relocating to another city', note: '' })

  return (
    <Modal
      open
      onClose={onClose}
      title="Give move-out notice"
      description={`Your notice period is ${stay.noticePeriod}. The earliest move-out date is ${formatDate(minDate)}.`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => onSubmit(form)}>
            Submit notice
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input label="Planned move-out date" type="date" min={minDate} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        <Select
          label="Reason"
          value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
          options={['Relocating to another city', 'Moving to a different PG', 'Course or job completed', 'Personal reasons', 'Other']}
        />
        <Textarea label="Anything the owner should know? (optional)" rows={3} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        <DemoNotice>The owner is not notified in Phase 1. Deposit refund will follow the PG’s policy.</DemoNotice>
      </div>
    </Modal>
  )
}

export default function TenantRoom() {
  useDocumentTitle('My room')
  const toast = useToast()
  const [now] = useState(() => new Date())
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [notice, setNotice] = useState(null)
  const { data: stay, initialLoading } = useAsync(() => tenantService.stay(), [])

  if (initialLoading) return <DashboardSkeleton />

  const { pg } = stay
  const start = new Date(stay.moveInDate)
  const end = new Date(stay.agreementEnd)
  const pct = ((now - start) / (end - start)) * 100

  const details = [
    ['Room number', stay.roomNumber],
    ['Floor', stay.floor],
    ['Bed', stay.bed],
    ['Room type', ROOM_TYPES[stay.roomType]],
    ['Monthly rent', formatCurrency(stay.monthlyRent)],
    ['Security deposit', formatCurrency(stay.deposit)],
    ['Move-in date', formatDate(stay.moveInDate)],
    ['Rent due', `${stay.rentDueDay}th of every month`],
  ]

  const demoDownload = () => toast({ title: 'Agreement download', description: 'Documents will be served from secure storage in Phase 2.', tone: 'info' })

  return (
    <>
      <PageHeader
        title="My room"
        description="Everything about your current accommodation in one place."
        actions={
          <Button to={`/pgs/${pg.id}`} variant="outline" icon={ExternalLink}>
            View PG listing
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card padded={false} className="overflow-hidden">
            <PGImage hue={pg.hue} variant={2} className="h-44 sm:h-52">
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 text-white sm:p-6">
                <div>
                  <p className="text-sm text-white/80">Room {stay.roomNumber} · {stay.bed}</p>
                  <h2 className="text-xl font-semibold text-white sm:text-2xl">{pg.name}</h2>
                  <p className="mt-1 flex items-center gap-1 text-sm text-white/80">
                    <MapPin className="size-3.5" /> {pg.address}
                  </p>
                </div>
                {notice ? <StatusBadge status="Notice period" /> : <StatusBadge status="Active" />}
              </div>
            </PGImage>
            <dl className="grid grid-cols-2 gap-px bg-slate-100 sm:grid-cols-4">
              {details.map(([k, v]) => (
                <div key={k} className="bg-white p-4 sm:p-5">
                  <dt className="text-xs text-slate-500">{k}</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-900">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader title="In your room" />
              <ul className="space-y-2.5">
                {stay.roomFeatures.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-slate-700">
                    <Check className="size-4 text-emerald-600" /> {f}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                <Utensils className="mt-0.5 size-4 shrink-0" />
                <span>
                  <span className="font-medium">Meal plan:</span> {stay.mealPlan}
                </span>
              </div>
            </Card>
            <Card>
              <CardHeader title="Roommates" description={`${ROOM_TYPES[stay.roomType]} · ${stay.roommates.length + 1} residents`} />
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <Avatar name="Aarav Sharma" size="sm" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">You</p>
                    <p className="text-xs text-slate-500">{stay.bed} · since {formatDate(stay.moveInDate)}</p>
                  </div>
                </li>
                {stay.roommates.map((r) => (
                  <li key={r.name} className="flex items-center gap-3">
                    <Avatar name={r.name} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">{r.name}</p>
                      <p className="text-xs text-slate-500">
                        {r.occupation} · since {formatDate(r.since)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <Card>
            <CardHeader title="PG amenities" />
            <AmenityGrid amenities={pg.amenities} />
          </Card>

          <Card>
            <CardHeader title="House rules" />
            <ul className="grid gap-3 sm:grid-cols-2">
              {pg.rules.map((rule) => (
                <li key={rule} className="flex gap-2.5 text-sm text-slate-600">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-600" /> {rule}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Rental agreement" />
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
              <span className="grid size-10 place-items-center rounded-lg bg-brand-50 text-brand-700">
                <FileSignature className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">Agreement_{stay.bookingId}.pdf</p>
                <p className="text-xs text-slate-500">
                  {formatDate(stay.moveInDate)} – {formatDate(stay.agreementEnd)}
                </p>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={demoDownload} aria-label="Download agreement">
                <Download className="size-4" />
              </Button>
            </div>
            <div className="mt-4">
              <div className="mb-1.5 flex justify-between text-xs text-slate-500">
                <span>{Math.round(pct)}% completed</span>
                <span>Notice period {stay.noticePeriod}</span>
              </div>
              <ProgressBar value={pct} tone="brand" label="Agreement completion" />
            </div>
            {notice ? (
              <div className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                Notice submitted. Planned move-out on <span className="font-semibold">{formatDate(notice.date)}</span> ({notice.reason.toLowerCase()}).
              </div>
            ) : (
              <Button variant="danger-outline" className="mt-5 w-full" icon={LogOut} onClick={() => setNoticeOpen(true)}>
                Give move-out notice
              </Button>
            )}
          </Card>

          <Card>
            <CardHeader title="Warden & support" />
            <div className="flex items-center gap-3">
              <Avatar name={stay.warden.name} />
              <div>
                <p className="text-sm font-semibold text-slate-900">{stay.warden.name}</p>
                <p className="text-xs text-slate-500">Resident warden · {stay.warden.hours}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="secondary" size="sm" icon={Phone} onClick={() => toast({ title: stay.warden.phone, description: 'Call the warden for urgent issues.', tone: 'info' })}>
                Call
              </Button>
              <Button to="/tenant/maintenance" variant="outline" size="sm" icon={BedDouble}>
                Raise ticket
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {noticeOpen && (
        <NoticeModal
          stay={stay}
          onClose={() => setNoticeOpen(false)}
          onSubmit={(form) => {
            setNotice(form)
            setNoticeOpen(false)
            toast({ title: 'Notice recorded (demo)', description: `Move-out planned for ${formatDate(form.date)}.` })
          }}
        />
      )}
    </>
  )
}

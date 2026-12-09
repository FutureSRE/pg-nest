import { useState } from 'react'
import { CheckCircle2, Clock, MessageSquarePlus, Plus, RotateCcw, Search, Wrench } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import FileDropzone from '@/components/common/FileDropzone'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card from '@/components/ui/Card'
import StatCard from '@/components/ui/StatCard'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import EmptyState from '@/components/ui/EmptyState'
import { Input, Select, Textarea } from '@/components/ui/Field'
import { cx } from '@/components/ui/cx'
import useAsync from '@/hooks/useAsync'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { tenantService } from '@/services/tenantService'
import { formatDate, toISODate } from '@/services/format'

const CATEGORIES = ['Electrical', 'Plumbing', 'Internet', 'Housekeeping', 'Furniture', 'Appliances', 'Pest control', 'Other']
const PRIORITIES = ['Low', 'Medium', 'High']
const EMPTY = { title: '', category: 'Electrical', priority: 'Medium', description: '', visit: 'Anytime' }

function NewTicketModal({ onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY)
  const [photo, setPhoto] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (form.title.trim().length < 5) next.title = 'Give the issue a short title (5+ characters)'
    if (form.description.trim().length < 15) next.description = 'Describe the issue in a little more detail'
    setErrors(next)
    if (Object.keys(next).length) return
    setSaving(true)
    const ticket = await tenantService.createTicket({ ...form, title: form.title.trim(), description: form.description.trim(), photo: photo?.name })
    onCreated(ticket)
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Raise a maintenance ticket"
      description="Your warden is notified and you can track progress here."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="new-ticket" loading={saving}>
            Submit ticket
          </Button>
        </>
      }
    >
      <form id="new-ticket" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Input className="sm:col-span-2" label="Issue title" value={form.title} onChange={set('title')} error={errors.title} placeholder="e.g. Geyser not heating water" required />
        <Select label="Category" value={form.category} onChange={set('category')} options={CATEGORIES} />
        <Select label="Priority" value={form.priority} onChange={set('priority')} options={PRIORITIES} hint="High = affects safety or basic use of the room" />
        <Textarea className="sm:col-span-2" label="Description" value={form.description} onChange={set('description')} error={errors.description} placeholder="When did it start? What have you noticed?" required />
        <Select className="sm:col-span-2" label="Preferred visit time" value={form.visit} onChange={set('visit')} options={['Anytime', 'Morning (8 AM – 12 PM)', 'Afternoon (12 – 4 PM)', 'Evening (4 – 8 PM)']} />
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-medium text-slate-700">Photo (optional)</p>
          <FileDropzone accept=".jpg,.jpeg,.png" maxSizeMB={5} onFile={setPhoto} compact />
          {photo && <p className="mt-2 text-xs text-slate-600">Attached: {photo.name}</p>}
        </div>
      </form>
    </Modal>
  )
}

function TicketDetail({ ticket, onClose, onUpdate }) {
  const [comment, setComment] = useState('')
  const [today] = useState(() => toISODate(new Date()))

  const addUpdate = (text, status) => onUpdate({ ...ticket, status: status ?? ticket.status, updates: [...ticket.updates, { date: today, by: 'You', text }] })

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={ticket.title}
      description={`${ticket.id} · ${ticket.category} · raised ${formatDate(ticket.createdAt)}`}
      footer={
        ticket.status === 'Resolved' ? (
          <Button variant="outline" icon={RotateCcw} onClick={() => addUpdate('Ticket reopened.', 'Open')}>
            Reopen ticket
          </Button>
        ) : (
          <Button variant="success" icon={CheckCircle2} onClick={() => addUpdate('Marked as resolved by resident.', 'Resolved')}>
            Mark as resolved
          </Button>
        )
      }
    >
      <div className="flex flex-wrap gap-2">
        <StatusBadge status={ticket.status} />
        <StatusBadge status={ticket.priority} />
      </div>
      <p className="mt-4 text-sm leading-relaxed text-slate-700">{ticket.description}</p>
      {ticket.photo && <p className="mt-2 text-xs text-slate-500">Attachment: {ticket.photo}</p>}

      <h3 className="mt-6 text-sm font-semibold text-slate-900">Activity</h3>
      <ol className="mt-3 space-y-4 border-l-2 border-slate-100 pl-5">
        {ticket.updates.map((u, i) => (
          <li key={i} className="relative">
            <span className="absolute top-1.5 -left-[27px] size-3 rounded-full bg-white ring-2 ring-brand-500" />
            <p className="text-sm text-slate-800">{u.text}</p>
            <p className="text-xs text-slate-500">
              {u.by} · {formatDate(u.date)}
            </p>
          </li>
        ))}
      </ol>

      <form
        className="mt-6 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!comment.trim()) return
          addUpdate(comment.trim())
          setComment('')
        }}
      >
        <input
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Add a comment for the warden…"
          className="h-10 flex-1 rounded-lg border border-slate-300 px-3 text-sm focus:border-brand-500 focus:ring-3 focus:ring-brand-100 focus:outline-none"
          aria-label="Comment"
        />
        <Button type="submit" variant="secondary" icon={MessageSquarePlus}>
          Add
        </Button>
      </form>
    </Modal>
  )
}

export default function TenantMaintenance() {
  useDocumentTitle('Maintenance tickets')
  const toast = useToast()
  const [tab, setTab] = useState('All')
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const { data: tickets, initialLoading, setData } = useAsync(() => tenantService.tickets(), [])

  if (initialLoading) return <DashboardSkeleton />

  const counts = (s) => tickets.filter((t) => t.status === s).length
  const q = query.trim().toLowerCase()
  const visible = tickets.filter((t) => (tab === 'All' || t.status === tab) && (!q || t.title.toLowerCase().includes(q) || t.id.toLowerCase().includes(q)))
  const selected = tickets.find((t) => t.id === selectedId)

  const onCreated = (ticket) => {
    setData((list) => [ticket, ...list])
    setCreating(false)
    toast({ title: `Ticket ${ticket.id} raised`, description: 'The warden will be notified once the backend is connected.' })
  }

  return (
    <>
      <PageHeader
        title="Maintenance tickets"
        description="Report issues in your room or the PG and follow them until they're fixed."
        actions={
          <Button icon={Plus} onClick={() => setCreating(true)}>
            New ticket
          </Button>
        }
      />

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatCard label="Open" value={counts('Open')} icon={Wrench} tone="info" />
        <StatCard label="In progress" value={counts('In progress')} icon={Clock} tone="warning" />
        <StatCard label="Resolved" value={counts('Resolved')} icon={CheckCircle2} tone="success" hint="Avg. resolution 1.4 days" />
      </div>

      <Card className="mt-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            tabs={['All', 'Open', 'In progress', 'Resolved'].map((s) => ({ value: s, label: s, count: s === 'All' ? tickets.length : counts(s) }))}
            value={tab}
            onChange={setTab}
          />
          <label className="relative sm:w-64">
            <span className="sr-only">Search tickets</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tickets"
              className="h-9 w-full rounded-lg border border-slate-300 pr-3 pl-9 text-sm focus:border-brand-500 focus:ring-3 focus:ring-brand-100 focus:outline-none"
            />
          </label>
        </div>

        {visible.length === 0 ? (
          <EmptyState icon={Wrench} title="No tickets here" description="Everything's working? Great! Raise a ticket whenever something needs fixing." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => setSelectedId(t.id)} className="flex w-full items-center gap-4 py-4 text-left transition hover:bg-slate-50 sm:-mx-2 sm:rounded-lg sm:px-2">
                  <span
                    className={cx(
                      'grid size-10 shrink-0 place-items-center rounded-xl',
                      t.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600' : t.status === 'In progress' ? 'bg-amber-50 text-amber-600' : 'bg-sky-50 text-sky-600',
                    )}
                  >
                    <Wrench className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{t.title}</p>
                    <p className="text-xs text-slate-500">
                      {t.id} · {t.category} · {formatDate(t.createdAt)} · {t.updates.length} updates
                    </p>
                  </div>
                  <div className="hidden items-center gap-2 sm:flex">
                    <StatusBadge status={t.priority} />
                  </div>
                  <StatusBadge status={t.status} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {creating && <NewTicketModal onClose={() => setCreating(false)} onCreated={onCreated} />}
      {selected && (
        <TicketDetail
          ticket={selected}
          onClose={() => setSelectedId(null)}
          onUpdate={(updated) => setData((list) => list.map((t) => (t.id === updated.id ? updated : t)))}
        />
      )}
    </>
  )
}

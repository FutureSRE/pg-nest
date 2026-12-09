import { useState } from 'react'
import { AlertTriangle, Building2, Check, CheckCircle2, Mail, MapPin, MessageSquare, Phone, UserCheck, X, XCircle } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card from '@/components/ui/Card'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import Modal from '@/components/ui/Modal'
import EmptyState from '@/components/ui/EmptyState'
import { Select, Textarea } from '@/components/ui/Field'
import { cx } from '@/components/ui/cx'
import useAsync from '@/hooks/useAsync'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { adminService } from '@/services/adminService'
import { formatDate } from '@/services/format'

const RISK_TONES = { Low: 'success', Medium: 'warning', High: 'danger' }
const REASONS = ['Identity documents do not match', 'Property ownership could not be verified', 'Address could not be verified', 'Incomplete documents', 'Other']

export default function AdminOwnerVerification() {
  useDocumentTitle('Owner verification')
  const toast = useToast()
  const [tab, setTab] = useState('Pending')
  const [selectedId, setSelectedId] = useState(null)
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState(REASONS[0])
  const [note, setNote] = useState('')
  const { data: apps, initialLoading, setData } = useAsync(() => adminService.ownerApplications(), [])

  if (initialLoading) return <DashboardSkeleton />

  const visible = apps.filter((a) => a.status === tab)
  const selected = visible.find((a) => a.id === selectedId) ?? visible[0]
  const issues = selected ? selected.documents.filter((d) => !d.ok).length : 0

  const decide = (status, why) => {
    setData((list) => list.map((a) => (a.id === selected.id ? { ...a, status, reason: why } : a)))
    toast({
      title: status === 'Approved' ? `${selected.business} verified` : `${selected.business} rejected`,
      description: status === 'Approved' ? 'The owner can now publish listings (demo).' : why,
      tone: status === 'Approved' ? 'success' : 'warning',
    })
    setRejecting(false)
    setSelectedId(null)
  }

  return (
    <>
      <PageHeader title="Owner verification" description="Review identity and property documents before owners can publish listings." />

      <Tabs
        tabs={['Pending', 'Approved', 'Rejected'].map((s) => ({ value: s, label: s, count: apps.filter((a) => a.status === s).length }))}
        value={tab}
        onChange={(v) => {
          setTab(v)
          setSelectedId(null)
        }}
        className="mb-5"
      />

      {visible.length === 0 ? (
        <Card>
          <EmptyState icon={UserCheck} title={`No ${tab.toLowerCase()} applications`} description="You're all caught up." />
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <Card padded={false} className="self-start overflow-hidden">
            <ul className="divide-y divide-slate-100">
              {visible.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(a.id)}
                    className={cx('flex w-full items-center gap-3 px-4 py-4 text-left transition', selected?.id === a.id ? 'bg-brand-50/70' : 'hover:bg-slate-50')}
                  >
                    <Avatar name={a.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{a.business}</p>
                      <p className="truncate text-xs text-slate-500">
                        {a.name} · {a.city}
                      </p>
                    </div>
                    <Badge tone={RISK_TONES[a.risk]}>{a.risk}</Badge>
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          {selected && (
            <Card>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-center gap-4">
                  <Avatar name={selected.name} size="lg" />
                  <div>
                    <h2 className="text-lg font-semibold">{selected.business}</h2>
                    <p className="text-sm text-slate-500">
                      {selected.id} · submitted {formatDate(selected.submittedOn)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <StatusBadge status={selected.status} />
                      <Badge tone={RISK_TONES[selected.risk]} icon={AlertTriangle}>
                        {selected.risk} risk
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <dl className="mt-6 grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                <div className="flex items-center gap-2 text-slate-700">
                  <UserCheck className="size-4 text-slate-400" /> {selected.name}
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="size-4 text-slate-400" /> {selected.email}
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="size-4 text-slate-400" /> {selected.phone}
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <MapPin className="size-4 text-slate-400" /> {selected.city}
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Building2 className="size-4 text-slate-400" /> {selected.properties} properties planned
                </div>
              </dl>

              <h3 className="mt-6 text-sm font-semibold text-slate-900">Documents</h3>
              <ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {selected.documents.map((d) => (
                  <li key={d.label} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{d.label}</p>
                      <p className="text-xs text-slate-500">{d.value}</p>
                    </div>
                    {d.ok ? (
                      <span className="flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="size-4" /> Verified
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs font-medium text-rose-600">
                        <XCircle className="size-4" /> Issue found
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              {selected.reason && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">Rejection reason: {selected.reason}</p>}

              {selected.status === 'Pending' && (
                <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-500">{issues ? `${issues} document issue${issues > 1 ? 's' : ''} need attention.` : 'All automated checks passed.'}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="ghost" icon={MessageSquare} onClick={() => toast({ title: `Information requested from ${selected.name}`, description: 'Owner messaging will be enabled in Phase 2.', tone: 'info' })}>
                      Request info
                    </Button>
                    <Button variant="danger-outline" icon={X} onClick={() => setRejecting(true)}>
                      Reject
                    </Button>
                    <Button variant="success" icon={Check} onClick={() => decide('Approved')}>
                      Approve owner
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      {rejecting && selected && (
        <Modal
          open
          onClose={() => setRejecting(false)}
          title={`Reject ${selected.business}?`}
          footer={
            <>
              <Button variant="ghost" onClick={() => setRejecting(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => decide('Rejected', note ? `${reason}. ${note}` : reason)}>
                Reject application
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} options={REASONS} />
            <Textarea label="Note to owner (optional)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        </Modal>
      )}
    </>
  )
}

import { useState } from 'react'
import { BedDouble, Camera, Check, CheckCircle2, ClipboardCheck, MapPin, PencilLine, X, XCircle } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import PGImage from '@/components/common/PGImage'
import StatusBadge from '@/components/common/StatusBadge'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card from '@/components/ui/Card'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import ProgressBar from '@/components/ui/ProgressBar'
import EmptyState from '@/components/ui/EmptyState'
import { Checkbox, Textarea } from '@/components/ui/Field'
import useAsync from '@/hooks/useAsync'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { adminService } from '@/services/adminService'
import { formatCurrency, formatDate } from '@/services/format'

const TABS = ['Pending', 'Changes requested', 'Approved', 'Rejected']

function ReviewModal({ submission, onClose, onDecision }) {
  const [checklist, setChecklist] = useState(submission.checklist)
  const [mode, setMode] = useState(null)
  const [message, setMessage] = useState('')
  const passed = checklist.filter((c) => c.ok).length
  const allPassed = passed === checklist.length
  const editable = submission.status === 'Pending' || submission.status === 'Changes requested'

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={submission.name}
      description={`${submission.id} · submitted by ${submission.owner} on ${formatDate(submission.submittedOn)}`}
      footer={
        editable &&
        (mode ? (
          <>
            <Button variant="ghost" onClick={() => setMode(null)}>
              Back
            </Button>
            <Button
              variant={mode === 'reject' ? 'danger' : 'primary'}
              disabled={message.trim().length < 10}
              onClick={() => onDecision(submission, mode === 'reject' ? 'Rejected' : 'Changes requested', message.trim(), checklist)}
            >
              {mode === 'reject' ? 'Reject listing' : 'Send change request'}
            </Button>
          </>
        ) : (
          <>
            <Button variant="danger-outline" icon={X} onClick={() => setMode('reject')}>
              Reject
            </Button>
            <Button variant="outline" icon={PencilLine} onClick={() => setMode('changes')}>
              Request changes
            </Button>
            <Button variant="success" icon={Check} disabled={!allPassed} onClick={() => onDecision(submission, 'Approved', '', checklist)}>
              Approve & publish
            </Button>
          </>
        ))
      }
    >
      <PGImage hue={submission.hue} className="h-40 rounded-xl" />
      <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
        {[
          ['Location', `${submission.locality}, ${submission.city}`],
          ['PG type', submission.gender],
          ['Beds', submission.beds],
          ['Rent from', formatCurrency(submission.priceFrom)],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-slate-500">{k}</dt>
            <dd className="font-medium text-slate-900">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Review checklist</h3>
          <span className="text-xs text-slate-500">
            {passed}/{checklist.length} passed
          </span>
        </div>
        <ProgressBar value={(passed / checklist.length) * 100} tone={allPassed ? 'success' : 'warning'} label="Checklist progress" />
        <div className="mt-4 space-y-3">
          {checklist.map((item, i) => (
            <Checkbox
              key={item.label}
              label={item.label}
              checked={item.ok}
              disabled={!editable}
              onChange={() => setChecklist((list) => list.map((c, j) => (j === i ? { ...c, ok: !c.ok } : c)))}
            />
          ))}
        </div>
        {!allPassed && editable && <p className="mt-3 text-xs text-amber-700">All checks must pass before a listing can be approved.</p>}
      </div>

      {submission.reason && <p className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Last feedback: {submission.reason}</p>}

      {mode && (
        <Textarea
          className="mt-5"
          label={mode === 'reject' ? 'Reason for rejection' : 'What should the owner change?'}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          hint="At least 10 characters. Shared with the owner."
        />
      )}
    </Modal>
  )
}

export default function AdminPropertyApprovals() {
  useDocumentTitle('Property approvals')
  const toast = useToast()
  const [tab, setTab] = useState('Pending')
  const [reviewingId, setReviewingId] = useState(null)
  const { data: submissions, initialLoading, setData } = useAsync(() => adminService.propertySubmissions(), [])

  if (initialLoading) return <DashboardSkeleton />

  const visible = submissions.filter((s) => s.status === tab)
  const reviewing = submissions.find((s) => s.id === reviewingId)

  const onDecision = (submission, status, reason, checklist) => {
    setData((list) => list.map((s) => (s.id === submission.id ? { ...s, status, reason: reason || s.reason, checklist } : s)))
    setReviewingId(null)
    toast({
      title: `${submission.name}: ${status.toLowerCase()}`,
      description: status === 'Approved' ? 'The listing is now live on PGNest (demo).' : 'The owner will be notified once messaging is connected.',
      tone: status === 'Approved' ? 'success' : 'info',
    })
  }

  return (
    <>
      <PageHeader title="PG / property approvals" description="Check listings for accuracy and safety before they go live." />

      <Tabs tabs={TABS.map((s) => ({ value: s, label: s, count: submissions.filter((x) => x.status === s).length }))} value={tab} onChange={setTab} className="mb-5" />

      {visible.length === 0 ? (
        <Card>
          <EmptyState icon={ClipboardCheck} title={`No ${tab.toLowerCase()} listings`} />
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {visible.map((s, i) => {
            const passed = s.checklist.filter((c) => c.ok).length
            return (
              <Card key={s.id} padded={false} className="flex flex-col overflow-hidden">
                <PGImage hue={s.hue} variant={i} className="h-32">
                  <span className="absolute top-3 left-3">
                    <StatusBadge status={s.status} className="bg-white/95!" />
                  </span>
                </PGImage>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-semibold text-slate-900">{s.name}</h3>
                  <p className="flex items-center gap-1 text-sm text-slate-500">
                    <MapPin className="size-3.5" /> {s.locality}, {s.city}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    by {s.owner} · {formatDate(s.submittedOn)}
                  </p>
                  <div className="mt-4 flex gap-4 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <BedDouble className="size-3.5" /> {s.beds} beds
                    </span>
                    <span className="flex items-center gap-1">
                      <Camera className="size-3.5" /> {s.photos} photos
                    </span>
                    <span>From {formatCurrency(s.priceFrom)}</span>
                  </div>
                  <ul className="mt-4 space-y-1.5">
                    {s.checklist.map((c) => (
                      <li key={c.label} className="flex items-center gap-2 text-xs">
                        {c.ok ? <CheckCircle2 className="size-3.5 text-emerald-600" /> : <XCircle className="size-3.5 text-rose-500" />}
                        <span className={c.ok ? 'text-slate-600' : 'text-rose-700'}>{c.label}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-5">
                    <div className="mb-3 flex justify-between text-xs text-slate-500">
                      <span>Checklist</span>
                      <span>
                        {passed}/{s.checklist.length}
                      </span>
                    </div>
                    <Button className="w-full" variant={s.status === 'Pending' ? 'primary' : 'outline'} onClick={() => setReviewingId(s.id)}>
                      {s.status === 'Pending' || s.status === 'Changes requested' ? 'Review listing' : 'View details'}
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {reviewing && <ReviewModal submission={reviewing} onClose={() => setReviewingId(null)} onDecision={onDecision} />}
    </>
  )
}

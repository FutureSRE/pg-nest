import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Eye, FileCheck2, FileText, Lock, Trash2, Upload } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import FileDropzone from '@/components/common/FileDropzone'
import DemoNotice from '@/components/common/DemoNotice'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card, { CardHeader } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'
import ProgressBar from '@/components/ui/ProgressBar'
import { cx } from '@/components/ui/cx'
import useAsync from '@/hooks/useAsync'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { tenantService } from '@/services/tenantService'
import { formatDate } from '@/services/format'

const formatSize = (bytes) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`)

function UploadModal({ doc, onClose, onUploaded }) {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const upload = async () => {
    setUploading(true)
    const result = await tenantService.uploadDocument(doc.id, file)
    onUploaded(doc.id, file, result)
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Upload ${doc.type.toLowerCase()}`}
      description={doc.hint}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={Upload} onClick={upload} disabled={!file} loading={uploading}>
            Upload document
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {doc.note && (
          <p className="flex gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {doc.note}
          </p>
        )}
        <FileDropzone onFile={setFile} disabled={uploading} />
        {file && (
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
            <FileText className="size-5 text-brand-600" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">{file.name}</p>
              <p className="text-xs text-slate-500">{formatSize(file.size)}</p>
            </div>
            <Button variant="ghost" size="icon-sm" onClick={() => setFile(null)} aria-label="Remove file" disabled={uploading}>
              <Trash2 className="size-4" />
            </Button>
          </div>
        )}
        <DemoNotice>Files are checked in your browser only and are not sent to any server in Phase 1.</DemoNotice>
      </div>
    </Modal>
  )
}

export default function TenantDocuments() {
  useDocumentTitle('Documents')
  const toast = useToast()
  const [uploadFor, setUploadFor] = useState(null)
  const [previews, setPreviews] = useState({})
  const { data: docs, initialLoading, setData } = useAsync(() => tenantService.documents(), [])

  // Release browser object URLs created for previews when leaving the page.
  const previewsRef = useRef(previews)
  useEffect(() => {
    previewsRef.current = previews
  }, [previews])
  useEffect(() => () => Object.values(previewsRef.current).forEach((url) => URL.revokeObjectURL(url)), [])

  if (initialLoading) return <DashboardSkeleton />

  const required = docs.filter((d) => d.required)
  const verified = required.filter((d) => d.status === 'Verified').length
  const completion = (required.filter((d) => ['Verified', 'Pending review'].includes(d.status)).length / required.length) * 100

  const onUploaded = (docId, file, result) => {
    setData((list) => list.map((d) => (d.id === docId ? { ...d, status: 'Pending review', fileName: result.fileName, uploadedOn: result.uploadedOn, note: undefined } : d)))
    setPreviews((p) => ({ ...p, [docId]: URL.createObjectURL(file) }))
    setUploadFor(null)
    toast({ title: 'Document uploaded', description: `${file.name} is now pending review (demo).` })
  }

  const remove = (doc) => {
    setData((list) => list.map((d) => (d.id === doc.id ? { ...d, status: 'Not uploaded', fileName: undefined, uploadedOn: undefined } : d)))
    setPreviews(({ [doc.id]: url, ...rest }) => {
      if (url) URL.revokeObjectURL(url)
      return rest
    })
  }

  const view = (doc) => {
    if (previews[doc.id]) window.open(previews[doc.id], '_blank', 'noopener')
    else toast({ title: 'Preview unavailable', description: 'Stored documents will be viewable once secure storage is connected in Phase 2.', tone: 'info' })
  }

  return (
    <>
      <PageHeader title="Documents" description="Upload and track the documents your PG needs for verification." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">KYC completion</p>
              <p className="text-2xl font-semibold text-slate-900">{Math.round(completion)}%</p>
            </div>
            <Badge tone={verified === required.length ? 'success' : 'warning'} icon={FileCheck2}>
              {verified} of {required.length} required documents verified
            </Badge>
          </div>
          <ProgressBar value={completion} className="mt-4" label="KYC completion" />
        </Card>
        <Card className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600">
            <Lock className="size-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">Your documents are private</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">Only you, your PG owner and the PGNest verification team can view them. ID numbers are always masked.</p>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {docs.map((doc) => {
          const uploaded = Boolean(doc.fileName)
          return (
            <Card key={doc.id} className={cx('flex flex-col', doc.status === 'Rejected' && 'border-rose-200')}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <FileText className="size-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">
                      {doc.type}
                      {!doc.required && <span className="ml-2 text-xs font-normal text-slate-400">Optional</span>}
                    </p>
                    <p className="text-xs text-slate-500">{doc.hint}</p>
                  </div>
                </div>
                <StatusBadge status={doc.status} />
              </div>

              {uploaded && (
                <p className="mt-4 truncate rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  {doc.fileName} · uploaded {formatDate(doc.uploadedOn)}
                </p>
              )}
              {doc.note && (
                <p className="mt-3 flex gap-2 text-xs text-rose-700">
                  <AlertTriangle className="size-3.5 shrink-0" /> {doc.note}
                </p>
              )}

              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {doc.status !== 'Verified' && (
                  <Button size="sm" variant={uploaded ? 'outline' : 'primary'} icon={Upload} onClick={() => setUploadFor(doc)}>
                    {uploaded ? 'Replace' : 'Upload'}
                  </Button>
                )}
                {uploaded && (
                  <Button size="sm" variant="ghost" icon={Eye} onClick={() => view(doc)}>
                    View
                  </Button>
                )}
                {previews[doc.id] && (
                  <Button size="sm" variant="ghost" icon={Trash2} className="text-rose-600 hover:bg-rose-50" onClick={() => remove(doc)}>
                    Remove
                  </Button>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <Card className="mt-6">
        <CardHeader title="Upload guidelines" />
        <ul className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
          <li>• Accepted formats: PDF, JPG or PNG, up to 5 MB</li>
          <li>• Make sure all four corners of the document are visible</li>
          <li>• Avoid glare and blur. Text should be readable</li>
          <li>• Mask the first 8 digits of your Aadhaar number</li>
        </ul>
      </Card>

      {uploadFor && <UploadModal doc={uploadFor} onClose={() => setUploadFor(null)} onUploaded={onUploaded} />}
    </>
  )
}

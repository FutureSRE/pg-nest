import { useState } from 'react'
import { BedDouble, Building2, ExternalLink, MapPin, Plus, Star, Wrench } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import PGImage from '@/components/common/PGImage'
import StatusBadge from '@/components/common/StatusBadge'
import DemoNotice from '@/components/common/DemoNotice'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card from '@/components/ui/Card'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import ProgressBar from '@/components/ui/ProgressBar'
import EmptyState from '@/components/ui/EmptyState'
import { Checkbox, Input, Select, Textarea, Toggle } from '@/components/ui/Field'
import useAsync from '@/hooks/useAsync'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { ownerService } from '@/services/ownerService'
import { AMENITIES, GENDER_OPTIONS } from '@/data/amenities'
import { CITY_NAMES } from '@/data/cities'
import { formatCompactCurrency, formatCurrency, formatDate } from '@/services/format'

const EMPTY = { name: '', city: '', locality: '', gender: 'Co-living', totalBeds: '', priceFrom: '', description: '', amenities: ['wifi', 'cctv'] }

function AddPropertyModal({ onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  const toggleAmenity = (a) => setForm((f) => ({ ...f, amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a] }))

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (form.name.trim().length < 3) next.name = 'Enter the property name'
    if (!form.city) next.city = 'Choose a city'
    if (!form.locality.trim()) next.locality = 'Enter the locality'
    if (!(Number(form.totalBeds) > 0)) next.totalBeds = 'Enter the number of beds'
    if (!(Number(form.priceFrom) >= 2000)) next.priceFrom = 'Enter a starting rent of at least ₹2,000'
    if (form.description.trim().length < 30) next.description = 'Add a short description (30+ characters)'
    setErrors(next)
    if (Object.keys(next).length) return
    setSaving(true)
    const property = await ownerService.createProperty({ ...form, totalBeds: Number(form.totalBeds), priceFrom: Number(form.priceFrom) })
    onCreated(property)
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      title="Add a new property"
      description="Submitted properties are reviewed by the PGNest team before going live."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="add-property" loading={saving}>
            Submit for review
          </Button>
        </>
      }
    >
      <form id="add-property" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Input className="sm:col-span-2" label="Property name" value={form.name} onChange={set('name')} error={errors.name} placeholder="e.g. Maple Nest Annex" />
        <Select label="City" value={form.city} onChange={set('city')} options={CITY_NAMES} placeholder="Select city" error={errors.city} />
        <Input label="Locality" value={form.locality} onChange={set('locality')} error={errors.locality} placeholder="e.g. Koramangala 4th Block" />
        <Select label="PG type" value={form.gender} onChange={set('gender')} options={GENDER_OPTIONS} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Total beds" type="number" min="1" value={form.totalBeds} onChange={set('totalBeds')} error={errors.totalBeds} />
          <Input label="Rent from (₹)" type="number" min="0" step="500" value={form.priceFrom} onChange={set('priceFrom')} error={errors.priceFrom} />
        </div>
        <Textarea className="sm:col-span-2" label="Description" rows={3} value={form.description} onChange={set('description')} error={errors.description} />
        <fieldset className="sm:col-span-2">
          <legend className="mb-2 text-sm font-medium text-slate-700">Amenities</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {Object.entries(AMENITIES).map(([key, label]) => (
              <Checkbox key={key} label={label} checked={form.amenities.includes(key)} onChange={() => toggleAmenity(key)} />
            ))}
          </div>
        </fieldset>
        <DemoNotice className="sm:col-span-2">Photo upload, map pinning and document checks will be added with the backend. The property is kept in this session only.</DemoNotice>
      </form>
    </Modal>
  )
}

export default function OwnerProperties() {
  useDocumentTitle('My PGs')
  const toast = useToast()
  const [tab, setTab] = useState('All')
  const [adding, setAdding] = useState(false)
  const { data: properties, initialLoading, setData } = useAsync(() => ownerService.properties(), [])

  if (initialLoading) return <DashboardSkeleton />

  const visible = tab === 'All' ? properties : properties.filter((p) => p.status === tab)
  const totals = properties
    .filter((p) => p.status === 'Active')
    .reduce((acc, p) => ({ beds: acc.beds + p.totalBeds, occupied: acc.occupied + p.occupiedBeds, revenue: acc.revenue + p.monthlyRevenue }), { beds: 0, occupied: 0, revenue: 0 })

  const toggleListed = (property, listed) => {
    setData((list) => list.map((p) => (p.id === property.id ? { ...p, listed } : p)))
    toast({ title: listed ? `${property.name} is visible to residents` : `${property.name} is hidden from search`, tone: listed ? 'success' : 'info' })
  }

  return (
    <>
      <PageHeader
        title="My PGs"
        description={`${properties.length} properties · ${totals.occupied}/${totals.beds} beds occupied · ${formatCompactCurrency(totals.revenue)} monthly rent roll`}
        actions={
          <Button icon={Plus} onClick={() => setAdding(true)}>
            Add property
          </Button>
        }
      />

      <Tabs
        tabs={['All', 'Active', 'Pending approval'].map((s) => ({ value: s, label: s, count: s === 'All' ? properties.length : properties.filter((p) => p.status === s).length }))}
        value={tab}
        onChange={setTab}
        className="mb-5"
      />

      {visible.length === 0 ? (
        <Card>
          <EmptyState icon={Building2} title="No properties in this view" action={<Button onClick={() => setAdding(true)}>Add property</Button>} />
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {visible.map((p, i) => {
            const pct = p.totalBeds ? (p.occupiedBeds / p.totalBeds) * 100 : 0
            const active = p.status === 'Active'
            return (
              <Card key={p.id} padded={false} className="flex flex-col overflow-hidden">
                <PGImage hue={p.hue} variant={i} className="h-36">
                  <div className="absolute top-3 left-3">
                    <StatusBadge status={p.status} className="bg-white/95!" />
                  </div>
                </PGImage>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-900">{p.name}</h3>
                      <p className="flex items-center gap-1 text-sm text-slate-500">
                        <MapPin className="size-3.5" /> {p.locality}, {p.city}
                      </p>
                    </div>
                    {p.rating && (
                      <span className="flex items-center gap-1 text-sm font-medium text-slate-700">
                        <Star className="size-3.5 fill-accent-300 text-accent-300" /> {p.rating}
                      </span>
                    )}
                  </div>

                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-xs text-slate-500">
                      <span>Occupancy</span>
                      <span>
                        {p.occupiedBeds}/{p.totalBeds} beds · {Math.round(pct)}%
                      </span>
                    </div>
                    <ProgressBar value={pct} label={`${p.name} occupancy`} />
                  </div>

                  <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-slate-50 p-2">
                      <dt className="text-[11px] text-slate-500">Rent from</dt>
                      <dd className="text-sm font-semibold text-slate-900">{formatCurrency(p.priceFrom)}</dd>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2">
                      <dt className="text-[11px] text-slate-500">Monthly</dt>
                      <dd className="text-sm font-semibold text-slate-900">{formatCompactCurrency(p.monthlyRevenue)}</dd>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2">
                      <dt className="text-[11px] text-slate-500">Open tickets</dt>
                      <dd className="text-sm font-semibold text-slate-900">{p.openTickets}</dd>
                    </div>
                  </dl>

                  {active ? (
                    <Toggle className="mt-4" label="Listed on PGNest" description={p.listed ? 'Visible in search results' : 'Hidden from residents'} checked={p.listed} onChange={(v) => toggleListed(p, v)} />
                  ) : (
                    <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">Submitted {formatDate(p.submittedOn)}. Review usually takes 2–3 business days.</p>
                  )}

                  <div className="mt-auto flex gap-2 pt-5">
                    <Button to={`/owner/rooms?pg=${p.id}`} size="sm" variant="secondary" icon={BedDouble} className="flex-1" disabled={!active}>
                      Rooms
                    </Button>
                    <Button to={`/owner/maintenance?pg=${p.id}`} size="sm" variant="outline" icon={Wrench} className="flex-1" disabled={!active}>
                      Tickets
                    </Button>
                    {active && (
                      <Button to={`/pgs/${p.id}`} size="icon-sm" variant="ghost" aria-label="View public listing">
                        <ExternalLink className="size-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {adding && (
        <AddPropertyModal
          onClose={() => setAdding(false)}
          onCreated={(property) => {
            setData((list) => [...list, property])
            setAdding(false)
            setTab('Pending approval')
            toast({ title: 'Property submitted for review', description: `${property.name} will appear after admin approval (demo).` })
          }}
        />
      )}
    </>
  )
}

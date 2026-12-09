import { useState } from 'react'
import { BadgeCheck, KeyRound, Save } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import Card, { CardHeader } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import { Input, Select, Textarea, Toggle } from '@/components/ui/Field'
import useAsync from '@/hooks/useAsync'
import useAuth from '@/hooks/useAuth'
import useToast from '@/hooks/useToast'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { tenantService } from '@/services/tenantService'

const PHONE_RE = /^[+\d][\d\s-]{9,14}$/

function ProfileForm({ initial }) {
  const { user, updateUser } = useAuth()
  const toast = useToast()
  const [profile, setProfile] = useState({ ...initial, name: user.name, email: user.email, phone: user.phone ?? initial.phone })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [pwErrors, setPwErrors] = useState({})

  const set = (field) => (e) => setProfile((p) => ({ ...p, [field]: e.target.value }))
  const setEmergency = (field) => (e) => setProfile((p) => ({ ...p, emergencyContact: { ...p.emergencyContact, [field]: e.target.value } }))
  const setPref = (field) => (value) => setProfile((p) => ({ ...p, preferences: { ...p.preferences, [field]: value } }))

  const save = async (e) => {
    e.preventDefault()
    const next = {}
    if (profile.name.trim().length < 2) next.name = 'Enter your full name'
    if (!PHONE_RE.test(profile.phone.trim())) next.phone = 'Enter a valid phone number'
    if (!PHONE_RE.test(profile.emergencyContact.phone.trim())) next.emergencyPhone = 'Enter a valid phone number'
    setErrors(next)
    if (Object.keys(next).length) return
    setSaving(true)
    await tenantService.updateProfile(profile)
    updateUser({ name: profile.name.trim(), phone: profile.phone.trim() })
    setSaving(false)
    toast({ title: 'Profile saved', description: 'Changes are stored in this browser for the demo.' })
  }

  const changePassword = (e) => {
    e.preventDefault()
    const next = {}
    if (!pw.current) next.current = 'Enter your current password'
    if (pw.next.length < 8) next.next = 'Use at least 8 characters'
    if (pw.confirm !== pw.next) next.confirm = 'Passwords do not match'
    setPwErrors(next)
    if (Object.keys(next).length) return
    setPw({ current: '', next: '', confirm: '' })
    toast({ title: 'Password change simulated', description: 'Passwords will be managed by the auth service in Phase 2.', tone: 'info' })
  }

  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <form onSubmit={save} noValidate className="space-y-6">
          <Card>
            <CardHeader title="Personal information" description="Shared with your PG owner for verification." />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full name" value={profile.name} onChange={set('name')} error={errors.name} />
              <Input label="Email" value={profile.email} disabled hint="Contact support to change your email" />
              <Input label="Phone" type="tel" value={profile.phone} onChange={set('phone')} error={errors.phone} />
              <Input label="Date of birth" type="date" value={profile.dob} onChange={set('dob')} />
              <Select label="Gender" value={profile.gender} onChange={set('gender')} options={['Female', 'Male', 'Non-binary', 'Prefer not to say']} />
              <Input label="Occupation" value={profile.occupation} onChange={set('occupation')} />
              <Input className="sm:col-span-2" label="Company / college" value={profile.organisation} onChange={set('organisation')} />
              <Textarea className="sm:col-span-2" label="Permanent address" rows={2} value={profile.permanentAddress} onChange={set('permanentAddress')} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Emergency contact" description="Used only in case of an emergency." />
            <div className="grid gap-4 sm:grid-cols-3">
              <Input label="Name" value={profile.emergencyContact.name} onChange={setEmergency('name')} />
              <Select label="Relation" value={profile.emergencyContact.relation} onChange={setEmergency('relation')} options={['Mother', 'Father', 'Sibling', 'Spouse', 'Guardian', 'Friend']} />
              <Input label="Phone" type="tel" value={profile.emergencyContact.phone} onChange={setEmergency('phone')} error={errors.emergencyPhone} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Notification preferences" />
            <div className="space-y-4">
              <Toggle label="Email notifications" description="Rent reminders, receipts and ticket updates" checked={profile.preferences.email} onChange={setPref('email')} />
              <Toggle label="SMS alerts" description="Due-date reminders and urgent announcements" checked={profile.preferences.sms} onChange={setPref('sms')} />
              <Toggle label="WhatsApp updates" description="Quick updates from your warden" checked={profile.preferences.whatsapp} onChange={setPref('whatsapp')} />
              <Toggle label="Offers & recommendations" description="Occasional emails about PGNest features" checked={profile.preferences.promotions} onChange={setPref('promotions')} />
            </div>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" icon={Save} loading={saving}>
              Save changes
            </Button>
          </div>
        </form>
      </div>

      <div className="space-y-6">
        <Card className="text-center">
          <Avatar name={profile.name} size="xl" className="mx-auto" />
          <p className="mt-4 text-lg font-semibold text-slate-900">{profile.name}</p>
          <p className="text-sm text-slate-500">{profile.email}</p>
          <Badge tone="warning" icon={BadgeCheck} className="mt-3">
            KYC in progress
          </Badge>
          <p className="mt-4 text-xs text-slate-500">Member since May 2024 · 3 stays booked</p>
        </Card>

        <Card>
          <CardHeader title="Change password" />
          <form onSubmit={changePassword} className="space-y-3" noValidate>
            <Input label="Current password" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} error={pwErrors.current} autoComplete="current-password" />
            <Input label="New password" type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} error={pwErrors.next} autoComplete="new-password" />
            <Input label="Confirm new password" type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} error={pwErrors.confirm} autoComplete="new-password" />
            <Button type="submit" variant="outline" icon={KeyRound} className="w-full">
              Update password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}

export default function TenantProfile() {
  useDocumentTitle('Profile')
  const { data, initialLoading } = useAsync(() => tenantService.profile(), [])

  return (
    <>
      <PageHeader title="Profile management" description="Keep your personal details, emergency contact and preferences up to date." />
      {initialLoading ? <DashboardSkeleton /> : <ProfileForm initial={data} />}
    </>
  )
}

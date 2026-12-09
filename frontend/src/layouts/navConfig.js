import {
  BedDouble,
  Bell,
  Building2,
  CalendarCheck,
  ChartColumn,
  ClipboardCheck,
  FileText,
  History,
  IndianRupee,
  LayoutDashboard,
  ScrollText,
  UserCheck,
  UserRound,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react'
import { TENANT_NOTIFICATIONS } from '@/data/tenant'
import { OWNER_BOOKINGS, OWNER_NOTIFICATIONS } from '@/data/owner'
import { OWNER_APPLICATIONS, PROPERTY_SUBMISSIONS } from '@/data/admin'

const unread = (list) => list.filter((n) => !n.read).length

export const NAV_CONFIG = {
  tenant: [
    { to: '/tenant', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/tenant/room', label: 'My Room', icon: BedDouble },
    { to: '/tenant/bookings', label: 'Booking History', icon: History },
    { to: '/tenant/payments', label: 'Rent & Payments', icon: Wallet },
    { to: '/tenant/documents', label: 'Documents', icon: FileText },
    { to: '/tenant/maintenance', label: 'Maintenance', icon: Wrench },
    { to: '/tenant/notifications', label: 'Notifications', icon: Bell, badge: unread(TENANT_NOTIFICATIONS) },
    { to: '/tenant/profile', label: 'Profile', icon: UserRound },
  ],
  owner: [
    { to: '/owner', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/owner/properties', label: 'My PGs', icon: Building2 },
    { to: '/owner/rooms', label: 'Rooms & Beds', icon: BedDouble },
    { to: '/owner/tenants', label: 'Tenants', icon: Users },
    { to: '/owner/bookings', label: 'Bookings', icon: CalendarCheck, badge: OWNER_BOOKINGS.filter((b) => b.status === 'Pending').length },
    { to: '/owner/payments', label: 'Rent & Payments', icon: IndianRupee },
    { to: '/owner/maintenance', label: 'Maintenance', icon: Wrench },
    { to: '/owner/notifications', label: 'Notifications', icon: Bell, badge: unread(OWNER_NOTIFICATIONS) },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/owner-verification', label: 'Owner Verification', icon: UserCheck, badge: OWNER_APPLICATIONS.filter((a) => a.status === 'Pending').length },
    { to: '/admin/property-approvals', label: 'Property Approvals', icon: ClipboardCheck, badge: PROPERTY_SUBMISSIONS.filter((p) => p.status === 'Pending').length },
    { to: '/admin/reports', label: 'Reports', icon: ChartColumn },
    { to: '/admin/audit', label: 'Audit Activity', icon: ScrollText },
  ],
}

export const NOTIFICATION_PATH = {
  tenant: '/tenant/notifications',
  owner: '/owner/notifications',
}

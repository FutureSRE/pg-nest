import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import PublicLayout from '@/layouts/PublicLayout'
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import ProtectedRoute from '@/components/common/ProtectedRoute'
import PageLoader from '@/components/common/PageLoader'

// Public website
const Home = lazy(() => import('@/pages/Home'))
const BrowsePGs = lazy(() => import('@/pages/BrowsePGs'))
const PGDetails = lazy(() => import('@/pages/PGDetails'))
const ComparePGs = lazy(() => import('@/pages/ComparePGs'))
const Availability = lazy(() => import('@/pages/Availability'))
const Booking = lazy(() => import('@/pages/Booking'))
const Login = lazy(() => import('@/pages/Login'))
const Register = lazy(() => import('@/pages/Register'))
const About = lazy(() => import('@/pages/About'))
const Contact = lazy(() => import('@/pages/Contact'))
const FAQ = lazy(() => import('@/pages/FAQ'))
const NotFound = lazy(() => import('@/pages/NotFound'))

// Tenant dashboard
const TenantOverview = lazy(() => import('@/dashboards/tenant/TenantOverview'))
const TenantRoom = lazy(() => import('@/dashboards/tenant/TenantRoom'))
const TenantBookings = lazy(() => import('@/dashboards/tenant/TenantBookings'))
const TenantPayments = lazy(() => import('@/dashboards/tenant/TenantPayments'))
const TenantDocuments = lazy(() => import('@/dashboards/tenant/TenantDocuments'))
const TenantMaintenance = lazy(() => import('@/dashboards/tenant/TenantMaintenance'))
const TenantNotifications = lazy(() => import('@/dashboards/tenant/TenantNotifications'))
const TenantProfile = lazy(() => import('@/dashboards/tenant/TenantProfile'))

// Owner dashboard
const OwnerOverview = lazy(() => import('@/dashboards/owner/OwnerOverview'))
const OwnerProperties = lazy(() => import('@/dashboards/owner/OwnerProperties'))
const OwnerRooms = lazy(() => import('@/dashboards/owner/OwnerRooms'))
const OwnerTenants = lazy(() => import('@/dashboards/owner/OwnerTenants'))
const OwnerBookings = lazy(() => import('@/dashboards/owner/OwnerBookings'))
const OwnerPayments = lazy(() => import('@/dashboards/owner/OwnerPayments'))
const OwnerMaintenance = lazy(() => import('@/dashboards/owner/OwnerMaintenance'))
const OwnerNotifications = lazy(() => import('@/dashboards/owner/OwnerNotifications'))

// Admin dashboard
const AdminOverview = lazy(() => import('@/dashboards/admin/AdminOverview'))
const AdminUsers = lazy(() => import('@/dashboards/admin/AdminUsers'))
const AdminOwnerVerification = lazy(() => import('@/dashboards/admin/AdminOwnerVerification'))
const AdminPropertyApprovals = lazy(() => import('@/dashboards/admin/AdminPropertyApprovals'))
const AdminReports = lazy(() => import('@/dashboards/admin/AdminReports'))
const AdminAudit = lazy(() => import('@/dashboards/admin/AdminAudit'))

const guarded = (role) => (
  <ProtectedRoute role={role}>
    <DashboardLayout role={role} />
  </ProtectedRoute>
)

export default function App() {
  return (
    <Suspense fallback={<PageLoader className="min-h-dvh" />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="pgs" element={<BrowsePGs />} />
          <Route path="pgs/:id" element={<PGDetails />} />
          <Route path="pgs/:id/availability" element={<Availability />} />
          <Route path="compare" element={<ComparePGs />} />
          <Route path="book/:id" element={<Booking />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>

        <Route path="tenant" element={guarded('tenant')}>
          <Route index element={<TenantOverview />} />
          <Route path="room" element={<TenantRoom />} />
          <Route path="bookings" element={<TenantBookings />} />
          <Route path="payments" element={<TenantPayments />} />
          <Route path="documents" element={<TenantDocuments />} />
          <Route path="maintenance" element={<TenantMaintenance />} />
          <Route path="notifications" element={<TenantNotifications />} />
          <Route path="profile" element={<TenantProfile />} />
        </Route>

        <Route path="owner" element={guarded('owner')}>
          <Route index element={<OwnerOverview />} />
          <Route path="properties" element={<OwnerProperties />} />
          <Route path="rooms" element={<OwnerRooms />} />
          <Route path="tenants" element={<OwnerTenants />} />
          <Route path="bookings" element={<OwnerBookings />} />
          <Route path="payments" element={<OwnerPayments />} />
          <Route path="maintenance" element={<OwnerMaintenance />} />
          <Route path="notifications" element={<OwnerNotifications />} />
        </Route>

        <Route path="admin" element={guarded('admin')}>
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="owner-verification" element={<AdminOwnerVerification />} />
          <Route path="property-approvals" element={<AdminPropertyApprovals />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="audit" element={<AdminAudit />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

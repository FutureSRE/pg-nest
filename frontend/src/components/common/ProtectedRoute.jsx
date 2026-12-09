import { Navigate, useLocation } from 'react-router'
import useAuth from '@/hooks/useAuth'
import { ROLE_HOME } from '@/data/users'

/**
 * Client-side role guard for the demo dashboards.
 * Phase 2: the API will also enforce roles on every request.
 */
export default function ProtectedRoute({ role, children }) {
  const { user, signedOutTo } = useAuth()
  const location = useLocation()

  if (!user) {
    if (signedOutTo) return <Navigate to={signedOutTo} replace />
    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?redirect=${redirect}`} replace />
  }
  if (role && user.role !== role) {
    return <Navigate to={ROLE_HOME[user.role] ?? '/'} replace />
  }
  return children
}

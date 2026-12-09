import PageHeader from '@/components/common/PageHeader'
import NotificationsView from '@/components/common/NotificationsView'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import useAsync from '@/hooks/useAsync'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { tenantService } from '@/services/tenantService'

export default function TenantNotifications() {
  useDocumentTitle('Notifications')
  const { data, initialLoading, setData } = useAsync(() => tenantService.notifications(), [])

  if (initialLoading) return <DashboardSkeleton />

  return (
    <>
      <PageHeader title="Notifications" description="Rent reminders, maintenance updates and announcements from your PG." />
      <NotificationsView notifications={data} onChange={setData} />
    </>
  )
}

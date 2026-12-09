import PageHeader from '@/components/common/PageHeader'
import NotificationsView from '@/components/common/NotificationsView'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import useAsync from '@/hooks/useAsync'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { ownerService } from '@/services/ownerService'

export default function OwnerNotifications() {
  useDocumentTitle('Notifications')
  const { data, initialLoading, setData } = useAsync(() => ownerService.notifications(), [])

  if (initialLoading) return <DashboardSkeleton />

  return (
    <>
      <PageHeader title="Notifications" description="Booking requests, payment alerts, tickets and platform updates." />
      <NotificationsView notifications={data} onChange={setData} />
    </>
  )
}

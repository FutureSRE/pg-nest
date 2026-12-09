import Badge from '@/components/ui/Badge'

const STATUS_TONES = {
  // positive
  active: 'success',
  paid: 'success',
  verified: 'success',
  approved: 'success',
  confirmed: 'success',
  resolved: 'success',
  completed: 'neutral',
  occupied: 'brand',
  vacant: 'success',
  // waiting
  pending: 'warning',
  'pending review': 'warning',
  'pending approval': 'warning',
  'changes requested': 'warning',
  due: 'warning',
  'in progress': 'info',
  'notice period': 'warning',
  'paid late': 'warning',
  open: 'info',
  maintenance: 'warning',
  // negative
  overdue: 'danger',
  rejected: 'danger',
  cancelled: 'neutral',
  suspended: 'danger',
  'moved out': 'neutral',
  'not uploaded': 'neutral',
  // priorities & severities
  high: 'danger',
  medium: 'warning',
  low: 'neutral',
  critical: 'danger',
  warning: 'warning',
  info: 'info',
}

export default function StatusBadge({ status, className }) {
  const tone = STATUS_TONES[String(status).toLowerCase()] ?? 'neutral'
  return (
    <Badge tone={tone} dot className={className}>
      {status}
    </Badge>
  )
}

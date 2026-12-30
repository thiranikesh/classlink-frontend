import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

const TONES = {
  ACTIVE: 'border-success/30 bg-success/10 text-success',
  PUBLISHED: 'border-success/30 bg-success/10 text-success',
  OPEN: 'border-success/30 bg-success/10 text-success',
  SENT: 'border-success/30 bg-success/10 text-success',
  QUEUED: 'border-warning/30 bg-warning/10 text-warning',
  UNCONFIRMED: 'border-warning/30 bg-warning/10 text-warning',
  FAILED: 'border-destructive/30 bg-destructive/10 text-destructive',
  NOT_SENT_LIMIT: 'border-destructive/30 bg-destructive/10 text-destructive',
  PRESENT: 'border-success/30 bg-success/10 text-success',
  LATE: 'border-warning/30 bg-warning/10 text-warning',
  ABSENT: 'border-destructive/30 bg-destructive/10 text-destructive',
  NOT_LET_IN: 'border-destructive/30 bg-destructive/10 text-destructive',
  PAID: 'border-success/30 bg-success/10 text-success',
  PARTLY_PAID: 'border-warning/30 bg-warning/10 text-warning',
  UNPAID: 'border-warning/30 bg-warning/10 text-warning',
  STARTED: 'border-warning/30 bg-warning/10 text-warning',
  NOT_OPENED: 'border-warning/30 bg-warning/10 text-warning',
  PENDING: 'border-warning/30 bg-warning/10 text-warning',
  DRAFT: 'border-warning/30 bg-warning/10 text-warning',
  MOVED: 'border-warning/30 bg-warning/10 text-warning',
  OVERDUE: 'border-destructive/30 bg-destructive/10 text-destructive',
  VOID: 'border-destructive/30 bg-destructive/10 text-destructive',
  CANCELLED: 'border-destructive/30 bg-destructive/10 text-destructive',
  SUSPENDED: 'border-destructive/30 bg-destructive/10 text-destructive',
  REJECTED: 'border-destructive/30 bg-destructive/10 text-destructive',
}

export default function StatusBadge({ status }) {
  const { t } = useTranslation()
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        TONES[status] ?? 'bg-muted text-muted-foreground',
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {t(`status.${status}`)}
    </span>
  )
}

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ErrorState from '@/components/common/ErrorState'
import StatusBadge from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useAttendance } from '@/hooks/useAttendance'
import { formatLocal, formatTime } from '@/lib/format'
import ExcuseDialog from './ExcuseDialog'

function Times({ student }) {
  const { t } = useTranslation()
  if (!student.arrivedAt) return null
  return (
    <p className="text-xs text-muted-foreground">
      {t('attendance.arrivedAt', { time: formatTime(student.arrivedAt.slice(11)) })}
      {student.leftAt && (
        <span className={student.leftEarly ? 'text-warning' : undefined}>
          {' · '}
          {t(student.leftEarly ? 'attendance.leftEarlyAt' : 'attendance.leftAt', { time: formatTime(student.leftAt.slice(11)) })}
        </span>
      )}
    </p>
  )
}

/** Changes whether a student who has not come is excused. */
function ExcuseButton({ student, onClick }) {
  const { t } = useTranslation()
  if (student.arrivedAt || student.status === 'NOT_LET_IN') return null
  const isExcused = student.status === 'EXCUSED'
  return (
    <Button size="xs" variant="outline" className="mt-1.5 h-auto min-h-6 shrink py-1 text-left whitespace-normal" onClick={onClick} aria-label={t(isExcused ? 'attendance.removeExcuseOf' : 'attendance.excuseOf', { name: student.studentName })}>
      {t(isExcused ? 'attendance.removeExcuse' : 'attendance.excuse')}
    </Button>
  )
}

/** Who has come to one class: everyone enrolled on that day. */
export default function AttendanceDialog({ sessionId, onClose }) {
  const { t } = useTranslation()
  const { data, error, refetch } = useAttendance(sessionId)
  const [excusing, setExcusing] = useState(null)
  if (excusing) return <ExcuseDialog sessionId={sessionId} student={excusing} className={data.className} onClose={() => setExcusing(null)} />
  let content
  if (error && !data) content = <ErrorState error={error} onRetry={refetch} />
  else if (!data) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-48 rounded-xl" />
  else if (!data.students.length) content = <p className="rounded-xl border bg-card px-3 py-6 text-center text-sm text-muted-foreground">{t('attendance.empty')}</p>
  else {
    content = (
      <>
        <p className="text-sm font-medium">{t('attendance.summary', { arrived: data.students.filter(({ arrivedAt }) => arrivedAt).length, all: data.students.length })}</p>
        <ul className="min-w-0 divide-y rounded-xl border bg-card text-sm">
          {data.students.map((student) => (
            <li key={student.studentId} className="flex items-start justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <p className="font-medium wrap-anywhere">{student.studentName}</p>
                <Times student={student} />
                {student.reason && <p className="text-xs text-muted-foreground wrap-anywhere">{student.reason}</p>}
                <ExcuseButton student={student} onClick={() => setExcusing(student)} />
              </div>
              <StatusBadge status={student.status ?? 'NOT_ARRIVED'} />
            </li>
          ))}
        </ul>
      </>
    )
  }
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('attendance.title')}</DialogTitle>
          <DialogDescription>{data ? `${data.className} · ${formatLocal(data.startsAt)}` : t('common.loading')}</DialogDescription>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  )
}

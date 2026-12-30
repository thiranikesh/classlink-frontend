import { Check, CircleAlert, CircleHelp, Clock, DoorOpen, Lock, LogOut, TriangleAlert, UsersRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { formatMoney, formatMonth, formatTime } from '@/lib/format'
import { timeRange } from '@/lib/timetable'
import { cn } from '@/lib/utils'

const LOOKS = {
  ARRIVED: [Check, 'border-success/40 bg-success/10', 'bg-success text-white'],
  LEFT: [LogOut, 'border-primary/40 bg-accent', 'bg-primary text-primary-foreground'],
  NOT_LET_IN: [Lock, 'border-destructive bg-destructive/10', 'bg-destructive text-white'],
  ALREADY_MARKED: [Clock, 'border-warning/40 bg-warning/10', 'bg-warning text-white'],
  CHOOSE: [CircleHelp, 'border-primary/40 bg-accent', 'bg-primary text-primary-foreground'],
  NO_CLASS: [CircleAlert, 'border-destructive/40 bg-destructive/10', 'bg-destructive text-white'],
  NOT_VALID: [CircleAlert, 'border-destructive/40 bg-destructive/10', 'bg-destructive text-white'],
}
const clock = (value) => formatTime(value?.slice(11))

function resultText({ result, status, arrivedAt, leftAt }, t) {
  if (result === 'ARRIVED') return t(status === 'LATE' ? 'door.arrivedLate' : 'door.arrived', { time: clock(arrivedAt) })
  if (result === 'LEFT') return t('door.left', { time: clock(leftAt) })
  if (result === 'ALREADY_MARKED') return leftAt ? t('door.alreadyLeft', { time: clock(leftAt) }) : t('door.alreadyArrived', { time: clock(arrivedAt) })
  return t(`door.results.${result}`)
}

/** Why the student is kept out, and the way to let them in. */
function LockNotice({ lock, onLetIn }) {
  const { t } = useTranslation()
  return (
    <div className="mt-4 space-y-3 rounded-lg border border-destructive/30 bg-card px-3 py-3 text-sm">
      <div className="space-y-1 font-medium text-destructive">
        {lock.overdue !== null && <p>{t('door.lockedFees', { amount: formatMoney(lock.overdue) })}</p>}
        {lock.absences !== null && <p>{t('door.lockedAbsences', { number: lock.absences })}</p>}
      </div>
      <Button size="sm" onClick={onLetIn}>
        <DoorOpen aria-hidden />
        {t('door.letIn')}
      </Button>
    </div>
  )
}

/** The answer to one tap, large enough to read from a distance (ATT-3). */
export default function TapCard({ tap, onChoose, onShowClass, onLetIn }) {
  const { t } = useTranslation()
  const { session, fee } = tap
  const [Icon, box, badge] = LOOKS[tap.result]
  return (
    <div className={cn('rounded-2xl border-2 p-5 sm:p-6', box)}>
      <div className="flex items-start gap-4">
        <span className={cn('grid size-12 shrink-0 place-items-center rounded-full', badge)}>
          <Icon className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{resultText(tap, t)}</p>
          {tap.studentName && (
            <>
              <p className="mt-1 text-2xl font-bold wrap-anywhere sm:text-3xl">{tap.studentName}</p>
              <p className="text-sm text-muted-foreground tabular-nums">{tap.studentNo}</p>
            </>
          )}
          {session && (
            <p className="mt-3 wrap-anywhere">
              <span className="font-medium">{session.className}</span>
              <span className="block text-sm text-muted-foreground">
                {timeRange(session.startsAt.slice(11), session.endsAt.slice(11))} · {session.hallName}
              </span>
            </p>
          )}
          {fee && (
            <p className="mt-2 text-sm">
              {t('door.fee', { month: formatMonth(fee.month) })}{' '}
              <span className="font-medium">{fee.balance > 0 ? t('fees.toPayAmount', { amount: formatMoney(fee.balance) }) : t(`status.${fee.status}`)}</span>
            </p>
          )}
          {tap.parentsTold && <p className="mt-2 text-sm text-muted-foreground">{t('door.parentsTold')}</p>}
        </div>
      </div>
      {tap.lock && <LockNotice lock={tap.lock} onLetIn={onLetIn} />}
      {tap.overdue > 0 && !tap.lock?.overdue && (
        <p className="mt-4 flex items-center gap-2 rounded-lg border border-destructive/30 bg-card px-3 py-2 text-sm font-medium text-destructive">
          <TriangleAlert className="size-4 shrink-0" aria-hidden />
          {t('door.overdue', { amount: formatMoney(tap.overdue) })}
        </p>
      )}
      {session && tap.choices.length > 0 && <p className="mt-4 text-sm font-medium">{t('door.staying')}</p>}
      {tap.choices.length > 0 && (
        <ul className={cn('grid gap-2 sm:grid-cols-2', session ? 'mt-2' : 'mt-4')}>
          {tap.choices.map((choice) => (
            <li key={choice.id}>
              <Button variant="outline" className="h-auto w-full flex-col items-start gap-0 py-2.5 text-left whitespace-normal" onClick={() => onChoose(choice.id)}>
                <span className="font-semibold wrap-anywhere">{choice.className}</span>
                <span className="text-xs text-muted-foreground">
                  {timeRange(choice.startsAt.slice(11), choice.endsAt.slice(11))} · {choice.hallName}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      )}
      {session && (
        <Button size="sm" variant="outline" className="mt-4" onClick={() => onShowClass(session.id)}>
          <UsersRound aria-hidden />
          {t('attendance.show')}
        </Button>
      )}
    </div>
  )
}

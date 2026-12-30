import { CalendarDays, ChevronLeft, ChevronRight, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ChildPicker from '@/components/common/ChildPicker'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import SessionMenu from '@/components/common/SessionMenu'
import StatusBadge from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useChildren, useWeek } from '@/hooks/useTimetable'
import { formatDate, formatLocal } from '@/lib/format'
import { addDays, canChange, entriesOn, timeRange, weekday, weekStart } from '@/lib/timetable'
import { cn } from '@/lib/utils'
import { HOME } from '@/routes/navigation'
import { today } from '@/validation/studentSchemas'
import OpenTests from '@/pages/student/OpenTests'
import AttendanceDialog from './AttendanceDialog'
import LatestResults from './LatestResults'
import SessionDialog from './SessionDialog'

/** A class on one day. One that was moved to another day is also shown, crossed out, on its old day. */
function Entry({ session, movedAway, isTeacher, onChoose, onAttendance }) {
  const { t } = useTranslation()
  const isOff = movedAway || session.status === 'CANCELLED'
  const [start, end, hall] = movedAway
    ? [session.originalStartsAt, session.originalEndsAt, session.originalHallName]
    : [session.startsAt, session.endsAt, session.hallName]
  const time = timeRange(start.slice(11), end.slice(11))
  return (
    <li className={cn('rounded-xl border bg-card p-3 text-sm shadow-sm', isOff && 'border-dashed bg-transparent shadow-none')}>
      <div className="flex items-start justify-between gap-1">
        <div className={cn('min-w-0', isOff && 'text-muted-foreground line-through')}>
          <p className="text-xs font-medium">{time}</p>
          <p className="font-semibold break-words">{session.className}</p>
        </div>
        {isTeacher && !movedAway && canChange(session) && (
          <SessionMenu label={t('sessions.change', { name: session.className, time: formatLocal(session.startsAt) })} onChoose={(action) => onChoose({ session, action })} />
        )}
      </div>
      <p className={cn('text-xs text-muted-foreground', isOff && 'line-through')}>{[hall, !isTeacher && session.teacherName].filter(Boolean).join(' · ')}</p>
      {isTeacher && !movedAway && session.status !== 'CANCELLED' && (
        <Button size="sm" variant="outline" className="mt-2 h-auto min-h-8 w-full whitespace-normal" onClick={() => onAttendance(session.id)} aria-label={t('attendance.showOf', { name: session.className, time: formatLocal(session.startsAt) })}>
          {t('attendance.title')}
        </Button>
      )}
      {session.status !== 'SCHEDULED' && (
        <div className="mt-2 space-y-1 text-xs">
          <StatusBadge status={session.status} />
          {movedAway && <p>{t('sessions.movedTo', { date: formatLocal(session.startsAt), hall: session.hallName })}</p>}
          {session.status === 'MOVED' && !movedAway && <p>{t('sessions.movedFrom', { date: formatLocal(session.originalStartsAt), hall: session.originalHallName })}</p>}
          <p className="text-muted-foreground break-words">{t('sessions.reason', { reason: session.reason })}</p>
        </div>
      )}
    </li>
  )
}

function Week({ from, sessions, isTeacher, onChoose, onAttendance }) {
  const { t } = useTranslation()
  const days = Array.from({ length: 7 }, (_, index) => addDays(from, index))
  if (!sessions.length) {
    return (
      <div className="rounded-2xl border bg-card shadow-sm">
        <EmptyState icon={CalendarDays} title={t('timetable.empty')} description={t('timetable.emptyText')} />
      </div>
    )
  }
  return (
    <ol className="grid gap-4 lg:grid-cols-7 lg:gap-2">
      {days.map((day) => {
        const entries = entriesOn(day, sessions)
        const isToday = day === today()
        return (
          <li key={day} aria-current={isToday ? 'date' : undefined} className={cn('min-w-0', !entries.length && 'max-lg:hidden')}>
            <h2 className={cn('mb-2 flex items-baseline justify-between gap-2 rounded-lg bg-muted px-3 py-2 text-sm font-semibold lg:block', isToday && 'bg-primary text-primary-foreground')}>
              {t(`days.${weekday(day)}`)}
              <span className="block text-xs font-normal opacity-80">{formatDate(day)}</span>
            </h2>
            <ul className="space-y-2">
              {entries.map(({ session, movedAway }) => (
                <Entry key={`${session.id}-${movedAway}`} session={session} movedAway={movedAway} isTeacher={isTeacher} onChoose={onChoose} onAttendance={onAttendance} />
              ))}
            </ul>
          </li>
        )
      })}
    </ol>
  )
}

/** The first page of teachers, students and parents: their classes for one week (CLS-12). */
export default function Timetable() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const isParent = user.role === 'PARENT'
  const isTeacher = user.role === 'TEACHER'
  const [from, setFrom] = useState(() => weekStart(today()))
  const [childId, setChildId] = useState(null)
  const [changing, setChanging] = useState(null)
  const [attendanceOf, setAttendanceOf] = useState(null)
  const children = useChildren(isParent)
  const studentId = isParent ? (childId ?? children.data?.[0]?.id) : undefined
  const week = useWeek({ from, studentId }, !isParent || studentId !== undefined)

  let content
  if (isParent && children.error && !children.data) content = <ErrorState error={children.error} onRetry={children.refetch} />
  else if (isParent && children.data?.length === 0) content = <EmptyState icon={UsersRound} title={t('timetable.noChildren')} />
  else if (week.error && !week.data) content = <ErrorState error={week.error} onRetry={week.refetch} />
  else if (!week.data) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-64 rounded-2xl" />
  else {
    content = (
      <div aria-busy={week.isPlaceholderData} className={cn(week.isPlaceholderData && 'opacity-60')}>
        <Week from={from} sessions={week.data} isTeacher={isTeacher} onChoose={setChanging} onAttendance={setAttendanceOf} />
      </div>
    )
  }
  return (
    <>
      <PageHeader title={t('welcome.title', { name: user.fullName })} description={t(isTeacher ? 'timetable.teacherText' : 'timetable.text')} />
      <ChildPicker childList={children.data} value={studentId} onChange={setChildId} />
      {user.role === 'STUDENT' && <OpenTests />}
      {(user.role === 'STUDENT' || studentId !== undefined) && <LatestResults key={studentId} studentId={studentId} to={`${HOME[user.role]}/results`} />}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button variant="outline" size="icon" aria-label={t('timetable.previousWeek')} onClick={() => setFrom(addDays(from, -7))}>
          <ChevronLeft />
        </Button>
        <p aria-live="polite" className="text-sm font-medium">
          {formatDate(from)} – {formatDate(addDays(from, 6))}
        </p>
        <Button variant="outline" size="icon" aria-label={t('timetable.nextWeek')} onClick={() => setFrom(addDays(from, 7))}>
          <ChevronRight />
        </Button>
        {from !== weekStart(today()) && (
          <Button variant="ghost" size="sm" onClick={() => setFrom(weekStart(today()))}>
            {t('timetable.thisWeek')}
          </Button>
        )}
      </div>
      {content}
      {attendanceOf && <AttendanceDialog sessionId={attendanceOf} onClose={() => setAttendanceOf(null)} />}
      {changing && <SessionDialog {...changing} onClose={() => setChanging(null)} />}
    </>
  )
}

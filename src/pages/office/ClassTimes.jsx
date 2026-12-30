import { CalendarDays, Plus, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import Notice from '@/components/common/Notice'
import SessionMenu from '@/components/common/SessionMenu'
import StatusBadge from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { useEndSlot, useSessions } from '@/hooks/useClasses'
import AttendanceDialog from '@/pages/shared/AttendanceDialog'
import SessionDialog from '@/pages/shared/SessionDialog'
import { formatDate, formatLocal } from '@/lib/format'
import { today } from '@/validation/studentSchemas'
import SlotDialog from './SlotDialog'
import StopDialog from './StopDialog'
import { canChange, slotText, timeRange, weekday } from '@/lib/timetable'

function UpcomingDates({ classId }) {
  const { t } = useTranslation()
  const [page, setPage] = useState(0)
  const [changing, setChanging] = useState(null)
  const [attendanceOf, setAttendanceOf] = useState(null)
  const query = useSessions({ classId, page, size: 5 })
  const columns = [
    {
      key: 'date',
      header: t('classes.date'),
      className: 'whitespace-normal [td&]:align-top',
      cell: ({ startsAt }) => {
        const date = startsAt.slice(0, 10)
        return (
          <>
            <p className="font-medium">{formatDate(date)}</p>
            <p className="text-xs text-muted-foreground">{t(`days.${weekday(date)}`)}</p>
          </>
        )
      },
    },
    {
      key: 'time',
      header: t('classes.time'),
      className: 'whitespace-normal [td&]:align-top',
      cell: ({ startsAt, endsAt, hallName, status, reason, originalStartsAt, originalHallName }) => (
        <>
          <p className={status === 'CANCELLED' ? 'line-through' : undefined}>{timeRange(startsAt.slice(11), endsAt.slice(11))}</p>
          <p className="text-xs text-muted-foreground">{hallName}</p>
          {status !== 'SCHEDULED' && (
            <div className="mt-1.5 space-y-1 text-xs">
              <StatusBadge status={status} />
              {status === 'MOVED' && <p>{t('sessions.movedFrom', { date: formatLocal(originalStartsAt), hall: originalHallName })}</p>}
              <p className="text-muted-foreground">{t('sessions.reason', { reason })}</p>
            </div>
          )}
        </>
      ),
    },
    {
      key: 'change',
      header: <span className="sr-only">{t('common.change')}</span>,
      className: 'px-2 text-right [td&]:align-top',
      cell: (session) => {
        const names = { name: session.className, time: formatLocal(session.startsAt) }
        return (
          canChange(session) && (
            <>
              <Button variant="ghost" size="icon-sm" aria-label={t('attendance.showOf', names)} onClick={() => setAttendanceOf(session.id)}>
                <UsersRound />
              </Button>
              <SessionMenu label={t('sessions.change', names)} onChoose={(action) => setChanging({ session, action })} />
            </>
          )
        )
      },
    },
  ]
  return (
    <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <h2 className="border-b px-4 py-4 font-semibold">{t('classes.upcoming')}</h2>
      <DataTable columns={columns} query={query} onPageChange={setPage} empty={<EmptyState icon={CalendarDays} title={t('classes.noUpcoming')} />} />
      {attendanceOf && <AttendanceDialog sessionId={attendanceOf} onClose={() => setAttendanceOf(null)} />}
      {changing && <SessionDialog {...changing} onClose={() => setChanging(null)} />}
    </section>
  )
}

/** The weekly times of a class, and the dates created from them. */
export default function ClassTimes({ tuitionClass }) {
  const { t } = useTranslation()
  const [editing, setEditing] = useState(null)
  const [ending, setEnding] = useState(null)
  const { mutateAsync: endSlot } = useEndSlot()
  const { slots, capacity } = tuitionClass
  const isOpen = tuitionClass.status === 'ACTIVE'
  const smallHalls = [...new Map(slots.filter((slot) => slot.hallCapacity < capacity).map((slot) => [slot.hallId, slot])).values()]

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5">
          <h2 className="font-semibold">{t('classes.weeklyTimes')}</h2>
          {isOpen && (
            <Button size="sm" onClick={() => setEditing({})}>
              <Plus aria-hidden />
              {t('classes.addTime')}
            </Button>
          )}
        </div>
        {smallHalls.length > 0 && (
          <div className="px-4 pt-4">
            <Notice>
              {smallHalls.map((slot) => (
                <p key={slot.hallId}>{t('classes.hallTooSmall', { hall: slot.hallName, seats: slot.hallCapacity, capacity })}</p>
              ))}
            </Notice>
          </div>
        )}
        {slots.length ? (
          <ul className="divide-y">
            {slots.map((slot) => {
              const time = slotText(slot, t)
              const limits = [
                slot.validFrom > today() && t('classes.from', { date: formatDate(slot.validFrom) }),
                slot.validTo && t('classes.until', { date: formatDate(slot.validTo) }),
              ].filter(Boolean)
              return (
                <li key={slot.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-sm">
                  <div>
                    <p className="font-medium">{time}</p>
                    <p className="text-xs text-muted-foreground">{[slot.hallName, ...limits].join(' · ')}</p>
                  </div>
                  {isOpen && !slot.validTo && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setEditing(slot)} aria-label={t('classes.changeThis', { time })}>
                        {t('common.change')}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEnding(slot)} aria-label={t('classes.endThis', { time })}>
                        {t('classes.end')}
                      </Button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">{t('classes.noTimes')}</p>
        )}
      </section>
      <UpcomingDates classId={tuitionClass.id} />
      {editing && <SlotDialog tuitionClass={tuitionClass} slot={editing} onClose={() => setEditing(null)} />}
      {ending && (
        <StopDialog
          title={t('classes.endTime')}
          description={[t('classes.endTimeText'), tuitionClass.enrolled > 0 && t('classes.smsNote')].filter(Boolean).join(' ')}
          earliest={ending.validFrom}
          doneText={t('classes.timeEnded')}
          onStop={(from) => endSlot({ classId: tuitionClass.id, slotId: ending.id, from })}
          onClose={() => setEnding(null)}
        />
      )}
    </div>
  )
}

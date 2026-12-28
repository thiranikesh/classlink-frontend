import { UserMinus, UserPlus, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { useEndEnrolment, useEnrolments } from '@/hooks/useClasses'
import { formatDate } from '@/lib/format'
import EnrolDialog from './EnrolDialog'
import StopDialog from './StopDialog'

/** The students of a class. Those who left stay in their own list (CLS-8). */
export default function ClassStudents({ tuitionClass }) {
  const { t } = useTranslation()
  const [{ ended, page }, setView] = useState({ ended: false, page: 0 })
  const [enrolling, setEnrolling] = useState(false)
  const [leaving, setLeaving] = useState(null)
  const { mutateAsync: endEnrolment } = useEndEnrolment()
  const query = useEnrolments({ classId: tuitionClass.id, ended, page })
  const isOpen = tuitionClass.status === 'ACTIVE'

  const columns = [
    {
      key: 'name',
      header: t('students.student'),
      className: 'whitespace-normal',
      cell: (enrolment) => (
        <>
          <p className="font-medium">{enrolment.studentName}</p>
          <p className="text-xs text-muted-foreground tabular-nums">{enrolment.studentNo}</p>
        </>
      ),
    },
    { key: 'grade', header: t('fields.grade'), className: 'hidden sm:table-cell', cell: (enrolment) => t('students.gradeNumber', { grade: enrolment.grade }) },
    {
      key: 'dates',
      header: t('classes.joined'),
      className: 'whitespace-normal',
      cell: (enrolment) => (
        <>
          <p>{formatDate(enrolment.startDate)}</p>
          {enrolment.endDate && (
            <p className="text-xs text-muted-foreground">
              {t(ended ? 'fields.endDate' : 'classes.leaves')}: {formatDate(enrolment.endDate)}
            </p>
          )}
        </>
      ),
    },
    !ended && {
      key: 'end',
      header: <span className="sr-only">{t('common.remove')}</span>,
      className: 'px-2 text-right sm:px-4',
      cell: (enrolment) =>
        !enrolment.endDate && (
          <Button variant="outline" size="sm" onClick={() => setLeaving(enrolment)} aria-label={t('classes.endEnrolmentOf', { name: enrolment.studentName })}>
            <UserMinus className="sm:hidden" aria-hidden />
            <span className="hidden sm:inline">{t('common.remove')}</span>
          </Button>
        ),
    },
  ].filter(Boolean)

  return (
    <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5">
        <h2 className="font-semibold">{t('classes.students')}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label={t('classes.students')} className="flex rounded-lg border p-0.5">
            {[false, true].map((value) => (
              <Button key={String(value)} size="sm" variant={value === ended ? 'secondary' : 'ghost'} aria-pressed={value === ended} onClick={() => setView({ ended: value, page: 0 })}>
                {t(value ? 'classes.past' : 'classes.current')}
              </Button>
            ))}
          </div>
          {isOpen && (
            <Button size="sm" onClick={() => setEnrolling(true)}>
              <UserPlus aria-hidden />
              {t('classes.enrol')}
            </Button>
          )}
        </div>
      </div>
      <DataTable
        columns={columns}
        query={query}
        onPageChange={(next) => setView({ ended, page: next })}
        empty={<EmptyState icon={UsersRound} title={t(ended ? 'classes.noPastStudents' : 'classes.noStudents')} />}
      />
      {enrolling && <EnrolDialog tuitionClass={tuitionClass} onClose={() => setEnrolling(false)} />}
      {leaving && (
        <StopDialog
          title={t('classes.endEnrolment')}
          description={t('classes.endEnrolmentText', { name: leaving.studentName })}
          earliest={leaving.startDate}
          doneText={t('classes.enrolmentEnded')}
          onStop={(endDate) => endEnrolment({ classId: tuitionClass.id, enrolmentId: leaving.id, endDate })}
          onClose={() => setLeaving(null)}
        />
      )}
    </section>
  )
}

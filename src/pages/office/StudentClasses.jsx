import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { useEndEnrolment, useEnrol, useOpenClasses } from '@/hooks/useClasses'
import { showFormError } from '@/lib/errors'
import { formatDate } from '@/lib/format'
import { hallNames, slotText } from '@/lib/timetable'
import { joinSchema } from '@/validation/classSchemas'
import { today } from '@/validation/studentSchemas'
import StopDialog from './StopDialog'

function JoinDialog({ student, classes, onClose }) {
  const { t } = useTranslation()
  const { data } = useOpenClasses(student.grade)
  const { mutateAsync: enrol } = useEnrol()
  /** The choice that overlaps another class, until the user changes it or adds the student anyway (CLS-5). */
  const [overlap, setOverlap] = useState(null)
  const identity = ({ classId, startDate }) => `${classId}|${startDate}`
  const choices = data?.items.filter((item) => !classes.some(({ classId }) => classId === item.id)) ?? []

  const submit = async (values, helpers) => {
    helpers.setStatus(null)
    try {
      await enrol({ classId: Number(values.classId), studentId: student.id, startDate: values.startDate, allowOverlap: overlap === identity(values) })
      toast.success(t('classes.enrolled', { name: student.fullName }))
      onClose()
    } catch (error) {
      if (error.code === 'TIMETABLE_OVERLAP') setOverlap(identity(values))
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t('students.join')}
      description={`${student.fullName} · ${t('students.gradeNumber', { grade: student.grade })}`}
      initialValues={{ classId: '', startDate: today() }}
      schema={joinSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={({ values }) => t(overlap === identity(values) ? 'students.addAnyway' : 'students.join')}
    >
      <FormField
        name="classId"
        label={t('fields.class')}
        as="select"
        options={choices.map((item) => ({ value: String(item.id), label: [item.name, hallNames(item.slots)].filter(Boolean).join(' · ') }))}
        hint={data && !choices.length ? t('students.noClasses') : undefined}
      />
      <FormField name="startDate" label={t('classes.startsFrom')} type="date" min={today()} />
    </FormDialog>
  )
}

/** The classes and halls of one student. Changes are saved at once, apart from the student's own details. */
export default function StudentClasses({ student, classes }) {
  const { t } = useTranslation()
  const [joining, setJoining] = useState(false)
  const [leaving, setLeaving] = useState(null)
  const { mutateAsync: endEnrolment } = useEndEnrolment()
  return (
    <section aria-label={t('students.classesAndHalls')} className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">{t('students.classesAndHalls')}</h3>
          <p className="text-sm text-muted-foreground">{t('students.classesSaved')}</p>
        </div>
        {student.status === 'ACTIVE' && (
          <Button size="sm" variant="outline" onClick={() => setJoining(true)}>
            <Plus aria-hidden />
            {t('students.join')}
          </Button>
        )}
      </div>
      {classes.length ? (
        <ul className="divide-y rounded-xl border bg-card text-sm">
          {classes.map((item) => (
            <li key={item.enrolmentId} className="flex items-start justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <p className="font-medium wrap-anywhere">{item.className}</p>
                {item.slots.map((slot) => (
                  <p key={slot.id} className="text-xs text-muted-foreground">
                    {slotText(slot, t)} · <span className="font-medium text-foreground">{slot.hallName}</span>
                  </p>
                ))}
                {!item.slots.length && <p className="text-xs text-muted-foreground">{t('classes.noHall')}</p>}
                {item.startDate > today() && <p className="text-xs text-muted-foreground">{t('classes.from', { date: formatDate(item.startDate) })}</p>}
                {item.endDate && (
                  <p className="text-xs text-warning">
                    {t('classes.leaves')}: {formatDate(item.endDate)}
                  </p>
                )}
              </div>
              {!item.endDate && (
                <Button size="sm" variant="outline" onClick={() => setLeaving(item)} aria-label={t('students.leave', { name: item.className })}>
                  {t('common.remove')}
                </Button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border bg-card px-3 py-4 text-sm text-muted-foreground">{t('students.notInClass')}</p>
      )}
      {joining && <JoinDialog student={student} classes={classes} onClose={() => setJoining(false)} />}
      {leaving && (
        <StopDialog
          title={t('classes.endEnrolment')}
          description={`${leaving.className} · ${t('classes.endEnrolmentText', { name: student.fullName })}`}
          earliest={leaving.startDate}
          doneText={t('classes.enrolmentEnded')}
          onStop={(endDate) => endEnrolment({ classId: leaving.classId, enrolmentId: leaving.enrolmentId, endDate })}
          onClose={() => setLeaving(null)}
        />
      )}
    </section>
  )
}

import { useField } from 'formik'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import ErrorState from '@/components/common/ErrorState'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import SearchInput from '@/components/common/SearchInput'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useEnrol } from '@/hooks/useClasses'
import { useDebounced } from '@/hooks/useDebounced'
import { useStudents } from '@/hooks/useStudents'
import { showFormError } from '@/lib/errors'
import { enrolSchema } from '@/validation/classSchemas'
import { today } from '@/validation/studentSchemas'

function StudentName({ student }) {
  const { t } = useTranslation()
  return (
    <span className="min-w-0 flex-1 text-left">
      <span className="block truncate font-medium">{student.fullName}</span>
      <span className="block text-xs text-muted-foreground">
        {student.studentNo} · {t('students.gradeNumber', { grade: student.grade })}
      </span>
    </span>
  )
}

function StudentSearch({ onChoose }) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const search = useDebounced(text)
  const { data, error, isPending, refetch } = useStudents({ status: 'ACTIVE', size: 6, search: search || undefined })
  return (
    <>
      <SearchInput label={t('students.search')} value={text} onChange={setText} />
      {error && !data && <ErrorState error={error} onRetry={refetch} />}
      {isPending && <Skeleton className="h-28 rounded-lg" />}
      {data && !data.items.length && <p className="py-4 text-center text-sm text-muted-foreground">{t('common.noMatches')}</p>}
      {Boolean(data?.items.length) && (
        <ul className="divide-y overflow-hidden rounded-lg border bg-card text-sm">
          {data.items.map((student) => (
            <li key={student.id}>
              <button type="button" onClick={() => onChoose(student)} className="flex w-full px-3 py-2.5 outline-none hover:bg-accent focus-visible:bg-accent">
                <StudentName student={student} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function StudentField() {
  const { t } = useTranslation()
  const [{ value: student }, { error, touched }, { setValue }] = useField('student')
  return (
    <div role="group" aria-label={t('classes.chosenStudent')} className="space-y-2">
      {student ? (
        <div className="flex items-center gap-3 rounded-lg border bg-accent px-3 py-2.5 text-sm">
          <StudentName student={student} />
          <Button type="button" size="sm" variant="outline" onClick={() => setValue(null)}>
            {t('common.change')}
          </Button>
        </div>
      ) : (
        <StudentSearch onChoose={setValue} />
      )}
      {touched && error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {t(error)}
        </p>
      )}
    </div>
  )
}

export default function EnrolDialog({ tuitionClass, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: enrol } = useEnrol()
  /** The choice that overlaps another class, until the user changes it or adds the student anyway (CLS-5). */
  const [overlap, setOverlap] = useState(null)
  const identity = ({ student, startDate }) => `${student?.id}|${startDate}`
  const earliest = [today(), tuitionClass.startDate].sort().at(-1)

  const submit = async (values, helpers) => {
    helpers.setStatus(null)
    try {
      await enrol({ classId: tuitionClass.id, studentId: values.student.id, startDate: values.startDate, allowOverlap: overlap === identity(values) })
      toast.success(t('classes.enrolled', { name: values.student.fullName }))
      onClose()
    } catch (error) {
      if (error.code === 'TIMETABLE_OVERLAP') setOverlap(identity(values))
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t('classes.enrol')}
      description={t('classes.enrolText')}
      initialValues={{ student: null, startDate: earliest }}
      schema={enrolSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={({ values }) => t(overlap === identity(values) ? 'students.addAnyway' : 'classes.enrol')}
    >
      <StudentField />
      <FormField name="startDate" label={t('classes.startsFrom')} type="date" min={earliest} />
    </FormDialog>
  )
}

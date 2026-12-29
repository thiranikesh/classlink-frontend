import { useField } from 'formik'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ErrorState from '@/components/common/ErrorState'
import SearchInput from '@/components/common/SearchInput'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useDebounced } from '@/hooks/useDebounced'
import { useStudents } from '@/hooks/useStudents'

function StudentName({ student }) {
  const { t } = useTranslation()
  return (
    <span className="min-w-0 flex-1 text-left">
      <span className="block truncate font-medium">{student.fullName}</span>
      <span className="block text-xs text-muted-foreground">
        {student.studentNo}
        {student.grade && ` · ${t('students.gradeNumber', { grade: student.grade })}`}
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

/** The student chosen in a form, or a search for one. */
export default function StudentField() {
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

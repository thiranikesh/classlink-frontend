import { Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormError from '@/components/common/FormError'
import SubmitButton from '@/components/common/SubmitButton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useSaveMarks } from '@/hooks/useExams'
import { errorMessage } from '@/lib/errors'
import { formatMarks, isValidMark } from '@/lib/marks'
import { cn } from '@/lib/utils'

const HEAD = 'px-2 sm:px-3 text-xs font-medium text-muted-foreground'

function StudentName({ student, onOpen }) {
  const { t } = useTranslation()
  return (
    <TableCell className="px-2 sm:px-3 py-2.5 whitespace-normal">
      <button
        type="button"
        onClick={() => onOpen(student)}
        aria-label={t('exams.seeProgress', { name: student.fullName })}
        className="rounded-sm text-left font-medium outline-none wrap-anywhere hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring"
      >
        {student.fullName}
      </button>
      <p className="text-xs text-muted-foreground">{student.studentNo}</p>
    </TableCell>
  )
}

/** Marks that can no longer be typed over: shown to the owner and office, and to everyone after publishing. */
export function MarksList({ students, onOpen, onCorrect }) {
  const { t } = useTranslation()
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className={HEAD}>{t('fields.student')}</TableHead>
          <TableHead className={cn(HEAD, 'text-right')}>{t('exams.marks')}</TableHead>
          <TableHead className={cn(HEAD, 'text-center')}>{t('exams.grade')}</TableHead>
          <TableHead className={cn(HEAD, 'text-center')}>{t('exams.rank')}</TableHead>
          {onCorrect && (
            <TableHead className="w-0">
              <span className="sr-only">{t('common.change')}</span>
            </TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.map((student) => (
          <TableRow key={student.studentId}>
            <StudentName student={student} onOpen={onOpen} />
            <TableCell className="px-2 sm:px-3 text-right tabular-nums">{student.absent ? t('exams.absent') : student.marks === null ? '–' : formatMarks(student.marks)}</TableCell>
            <TableCell className="px-2 sm:px-3 text-center font-medium">{student.grade ?? '–'}</TableCell>
            <TableCell className="px-2 sm:px-3 text-center tabular-nums">{student.rank ?? '–'}</TableCell>
            {onCorrect && (
              <TableCell className="px-2">
                <Button variant="ghost" size="icon-sm" aria-label={t('exams.correctOne', { name: student.fullName })} onClick={() => onCorrect(student)}>
                  <Pencil />
                </Button>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

const savedValue = ({ marks, absent }) => ({ marks: marks === null ? '' : formatMarks(marks), absent })

/** The teacher types all marks here before publishing. Only changed students are sent. */
export default function MarksForm({ exam, students, onOpen, onPublish }) {
  const { t } = useTranslation()
  const { mutateAsync: save, isPending } = useSaveMarks()
  const [edits, setEdits] = useState({})
  const [error, setError] = useState(null)
  const valueOf = (student) => edits[student.studentId] ?? savedValue(student)
  const isWrong = ({ marks, absent }) => !absent && marks !== '' && !isValidMark(marks, exam.totalMarks)

  const changed = students.filter((student) => {
    const [now, before] = [valueOf(student), savedValue(student)]
    return now.absent !== before.absent || now.marks !== before.marks
  })
  const done = students.filter((student) => valueOf(student).absent || valueOf(student).marks !== '').length
  const hasWrong = students.some((student) => isWrong(valueOf(student)))
  const hasChanges = changed.length > 0

  useEffect(() => {
    if (!hasChanges) return undefined
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [hasChanges])

  const edit = (student, value) => setEdits((current) => ({ ...current, [student.studentId]: { ...savedValue(student), ...current[student.studentId], ...value } }))

  const submit = async (event) => {
    event.preventDefault()
    setError(null)
    try {
      await save({
        id: exam.id,
        version: exam.version,
        marks: changed.map((student) => {
          const { marks, absent } = valueOf(student)
          return { studentId: student.studentId, marks: absent || marks === '' ? null : Number(marks), absent }
        }),
      })
      setEdits({})
      toast.success(t('exams.marksSaved'))
    } catch (failure) {
      setError(errorMessage(failure, t))
    }
  }
  /** Enter goes to the next student, because marks are typed one after another from a pile of papers. */
  const goDown = (event) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    const inputs = [...event.currentTarget.form.querySelectorAll('input[data-mark]:not(:disabled)')]
    inputs[inputs.indexOf(event.currentTarget) + 1]?.focus()
  }
  return (
    <form onSubmit={submit} noValidate>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={HEAD}>{t('fields.student')}</TableHead>
            <TableHead className={cn(HEAD, 'w-28')}>{t('exams.marksOutOf', { total: exam.totalMarks })}</TableHead>
            <TableHead className={cn(HEAD, 'w-0 text-center')}>{t('exams.absent')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((student) => {
            const value = valueOf(student)
            const wrong = isWrong(value)
            const errorId = `mark-${student.studentId}-error`
            return (
              <TableRow key={student.studentId}>
                <StudentName student={student} onOpen={onOpen} />
                <TableCell className="px-2 sm:px-3 whitespace-normal">
                  <Input
                    data-mark
                    inputMode="decimal"
                    autoComplete="off"
                    className="w-20 bg-card tabular-nums"
                    aria-label={t('exams.marksOf', { name: student.fullName })}
                    aria-invalid={wrong}
                    aria-describedby={wrong ? errorId : undefined}
                    disabled={value.absent}
                    value={value.absent ? '' : value.marks}
                    onChange={(event) => edit(student, { marks: event.target.value.trim() })}
                    onKeyDown={goDown}
                  />
                  {wrong && (
                    <p id={errorId} role="alert" className="mt-1 text-xs font-medium text-destructive">
                      {t('exams.wrongMark', { total: exam.totalMarks })}
                    </p>
                  )}
                </TableCell>
                <TableCell className="px-2 sm:px-3 text-center">
                  <input
                    type="checkbox"
                    className="size-5 accent-primary"
                    aria-label={t('exams.absentOne', { name: student.fullName })}
                    checked={value.absent}
                    onChange={(event) => edit(student, { absent: event.target.checked, marks: '' })}
                  />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <div className="sticky bottom-0 space-y-3 rounded-b-2xl border-t bg-card px-4 py-3">
        <FormError message={error} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {t('exams.done', { done, all: students.length })}
            {hasChanges && <span className="font-medium text-warning"> · {t('exams.notSaved')}</span>}
          </p>
          <div className="flex flex-wrap gap-2">
            <SubmitButton busy={isPending} disabled={isPending || !hasChanges || hasWrong} variant={hasChanges ? undefined : 'outline'}>
              {t('exams.saveMarks')}
            </SubmitButton>
            <Button type="button" variant={hasChanges ? 'outline' : undefined} disabled={hasChanges || done < students.length} onClick={onPublish}>
              {t('exams.publish')}
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}

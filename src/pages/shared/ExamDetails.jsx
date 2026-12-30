import { ArrowLeft, Pencil, Trash2, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import Notice from '@/components/common/Notice'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useExam, usePreviewPublish } from '@/hooks/useExams'
import { errorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/format'
import { formatMarks } from '@/lib/marks'
import { HOME } from '@/routes/navigation'
import { today } from '@/validation/studentSchemas'
import ExamDialog from './ExamDialog'
import { CorrectDialog, DeleteExamDialog, ProgressDialog, PublishDialog } from './ExamDialogs'
import MarksForm, { MarksList } from './MarksTable'

/** One exam and its marks. Teachers enter and publish them, and the owner and office only look. */
export default function ExamDetails() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { user } = useAuth()
  const isTeacher = user.role === 'TEACHER'
  const { data, error, refetch } = useExam(id)
  const { mutate: preview } = usePreviewPublish()
  /** The open dialog: { name, student, notice } */
  const [dialog, setDialog] = useState(null)
  const close = () => setDialog(null)

  const exam = data?.exam
  const classPage = isTeacher ? '/teacher/exams' : `${HOME[user.role]}/classes`
  const backTo = !exam ? classPage : isTeacher ? `${classPage}?class=${exam.classId}` : `${classPage}/${exam.classId}`
  const back = (
    <Link to={backTo} className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
      <ArrowLeft className="size-4" aria-hidden />
      {isTeacher ? t('nav.exams') : (exam?.className ?? t('nav.classes'))}
    </Link>
  )
  if (!data) {
    return (
      <>
        {back}
        {error ? <ErrorState error={error} onRetry={refetch} /> : <Skeleton role="status" aria-label={t('common.loading')} className="h-72 rounded-2xl" />}
      </>
    )
  }

  const { average, highest, lowest, students } = data
  const isDraft = exam.status === 'DRAFT'
  const isHeld = exam.examDate <= today()
  const openProgress = (student) => setDialog({ name: 'progress', student })
  const startPublish = () =>
    preview(exam, {
      onSuccess: (notice) => setDialog({ name: 'publish', notice }),
      onError: (failure) => {
        toast.error(errorMessage(failure, t))
        refetch()
      },
    })

  let marks
  if (!students.length) marks = <EmptyState icon={UsersRound} title={t('exams.noStudents')} description={t('exams.noStudentsText')} />
  else if (isTeacher && isDraft && isHeld) marks = <MarksForm exam={exam} students={students} onOpen={openProgress} onPublish={startPublish} />
  else marks = <MarksList students={students} onOpen={openProgress} onCorrect={isTeacher && !isDraft ? (student) => setDialog({ name: 'correct', student }) : undefined} />
  return (
    <>
      {back}
      <PageHeader title={exam.title} description={[exam.className, formatDate(exam.examDate), t('exams.outOf', { total: exam.totalMarks })].join(' · ')}>
        <StatusBadge status={exam.status} />
        {isTeacher && isDraft && (
          <>
            <Button variant="outline" onClick={() => setDialog({ name: 'edit' })}>
              <Pencil aria-hidden />
              {t('common.edit')}
            </Button>
            <Button variant="outline" size="icon" aria-label={t('exams.delete')} onClick={() => setDialog({ name: 'delete' })}>
              <Trash2 className="text-destructive" />
            </Button>
          </>
        )}
      </PageHeader>
      <div className="space-y-4">
        {isTeacher && isDraft && <Notice>{t(isHeld ? 'exams.draftText' : 'exams.notHeld')}</Notice>}
        {average !== null && (
          <dl className="grid grid-cols-3 gap-3 rounded-2xl border bg-card p-4 shadow-sm">
            {[
              ['average', average],
              ['highest', highest],
              ['lowest', lowest],
            ].map(([name, value]) => (
              <div key={name}>
                <dt className="text-xs text-muted-foreground">{t(`exams.${name}`)}</dt>
                <dd className="mt-0.5 text-lg font-semibold tabular-nums">{formatMarks(value)}</dd>
              </div>
            ))}
          </dl>
        )}
        <section aria-label={t('exams.marks')} className="rounded-2xl border bg-card shadow-sm">
          {marks}
        </section>
      </div>
      {dialog?.name === 'edit' && <ExamDialog exam={exam} onClose={close} />}
      {dialog?.name === 'delete' && <DeleteExamDialog exam={exam} to={backTo} onClose={close} />}
      {dialog?.name === 'publish' && <PublishDialog exam={exam} notice={dialog.notice} onClose={close} />}
      {dialog?.name === 'correct' && <CorrectDialog exam={exam} student={dialog.student} onClose={close} />}
      {dialog?.name === 'progress' && <ProgressDialog exam={exam} student={dialog.student} onClose={close} />}
    </>
  )
}

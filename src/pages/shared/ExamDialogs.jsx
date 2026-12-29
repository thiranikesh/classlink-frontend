import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import ErrorState from '@/components/common/ErrorState'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import Notice from '@/components/common/Notice'
import ResultCard from '@/components/common/ResultCard'
import ResultsChart from '@/components/common/ResultsChart'
import SmsPreview from '@/components/common/SmsPreview'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useCorrectMark, useDeleteExam, usePublishExam, useStudentResults } from '@/hooks/useExams'
import { showFormError } from '@/lib/errors'
import { formatMarks } from '@/lib/marks'
import { correctionSchema } from '@/validation/examSchemas'

/** The last step before students and parents see the marks. */
export function PublishDialog({ exam, notice, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: publish } = usePublishExam()
  const submit = async (_, helpers) => {
    helpers.setStatus(null)
    try {
      await publish({ id: exam.id, version: exam.version })
      toast.success(t('exams.published'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t('exams.publish')}
      description={`${exam.title} · ${exam.className}`}
      initialValues={{}}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t(notice.messages ? 'exams.publishAndSend' : 'exams.publish')}
    >
      <Notice>{t('exams.publishWarning')}</Notice>
      <SmsPreview notice={notice} emptyText={t('exams.noSms')} />
    </FormDialog>
  )
}

/** Changes one published mark. The reason goes into the change history (EXM-8). */
export function CorrectDialog({ exam, student, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: correct } = useCorrectMark()
  const submit = async ({ marks, absent, reason, sendSms }, helpers) => {
    helpers.setStatus(null)
    try {
      await correct({ id: exam.id, studentId: student.studentId, version: exam.version, marks: absent ? null : Number(marks), absent, reason, sendSms })
      toast.success(t('exams.corrected'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t('exams.correct')}
      description={`${student.fullName} · ${exam.title}`}
      initialValues={{ marks: student.marks === null ? '' : formatMarks(student.marks), absent: student.absent, reason: '', sendSms: true }}
      schema={correctionSchema(exam.totalMarks)}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t('common.save')}
    >
      {({ values }) => (
        <>
          <FormField name="absent" label={t('exams.wasAbsent')} as="switch" />
          {!values.absent && <FormField name="marks" label={t('exams.marksOutOf', { total: exam.totalMarks })} inputMode="decimal" autoComplete="off" />}
          <FormField name="reason" label={t('fields.reason')} hint={t('exams.reasonHint')} maxLength={200} />
          <FormField name="sendSms" label={t('exams.sendSms')} hint={t('exams.sendSmsHint')} as="switch" />
        </>
      )}
    </FormDialog>
  )
}

export function DeleteExamDialog({ exam, to, onClose }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { mutateAsync: remove } = useDeleteExam()
  const submit = async (_, helpers) => {
    helpers.setStatus(null)
    try {
      await remove(exam.id)
      toast.success(t('exams.deleted'))
      navigate(to, { replace: true })
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog title={t('exams.delete')} description={t('exams.deleteText', { title: exam.title })} initialValues={{}} onSubmit={submit} onClose={onClose} submitLabel={t('exams.delete')} destructive />
  )
}

/** One student's published results in this class over time. */
export function ProgressDialog({ exam, student, onClose }) {
  const { t } = useTranslation()
  const { data, error, refetch } = useStudentResults({ classId: exam.classId, studentId: student.studentId, size: 20 })
  let content
  if (error && !data) content = <ErrorState error={error} onRetry={refetch} />
  else if (!data) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-48 rounded-2xl" />
  else if (!data.items.length) content = <p className="text-sm text-muted-foreground">{t('results.empty')}</p>
  else {
    content = (
      <>
        <ResultsChart results={data.items} />
        <ul className="space-y-3">
          {data.items.map((result) => (
            <ResultCard key={result.examId} result={{ ...result, topThree: [] }} />
          ))}
        </ul>
      </>
    )
  }
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{student.fullName}</DialogTitle>
          <DialogDescription>{exam.className}</DialogDescription>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  )
}

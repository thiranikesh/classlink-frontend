import { BookOpen, MessageCircleQuestion, Pencil } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import AnswerCard from '@/components/common/AnswerCard'
import ClassSelect from '@/components/common/ClassSelect'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import PageHeader from '@/components/common/PageHeader'
import Pager from '@/components/common/Pager'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useMyClasses } from '@/hooks/useMaterials'
import { useClassQuestions, useCorrectAnswer } from '@/hooks/useQuestions'
import { showFormError } from '@/lib/errors'
import { answerSchema } from '@/validation/questionSchemas'

function CorrectionDialog({ item, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: correct } = useCorrectAnswer()
  const submit = async ({ correction }, helpers) => {
    helpers.setStatus(null)
    try {
      await correct({ id: item.id, version: item.version, correction })
      toast.success(t('questions.correctionSaved'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog title={t('questions.correct')} description={item.question} initialValues={{ correction: item.correction ?? '' }} schema={answerSchema} onSubmit={submit} onClose={onClose} submitLabel={t('common.save')}>
      <FormField name="correction" label={t('questions.correctionLabel')} hint={t('questions.correctionHint')} as="textarea" maxLength={2000} />
    </FormDialog>
  )
}

/** Give a student to see only theirs, as the link on the progress page does. */
function ClassQuestions({ classId, studentId, onShowAll }) {
  const { t } = useTranslation()
  const [page, setPage] = useState(0)
  const [changing, setChanging] = useState(null)
  const { data, error, refetch } = useClassQuestions({ classId, studentId, page })
  if (error && !data) return <ErrorState error={error} onRetry={refetch} />
  if (!data) return <Skeleton role="status" aria-label={t('common.loading')} className="h-64 rounded-2xl" />
  if (!data.items.length) {
    return (
      <div className="rounded-2xl border bg-card shadow-sm">
        <EmptyState icon={MessageCircleQuestion} title={t('questions.empty')} description={t('questions.emptyTeacher')} />
      </div>
    )
  }
  return (
    <>
      {studentId && (
        <div className="mb-3 flex max-w-3xl flex-wrap items-center justify-between gap-2 text-sm">
          <p>{t('questions.onlyFrom', { name: data.items[0].studentName })}</p>
          <Button variant="outline" size="sm" onClick={onShowAll}>
            {t('questions.showAll')}
          </Button>
        </div>
      )}
      <ul className="max-w-3xl space-y-3">
        {data.items.map((item) => (
          <AnswerCard key={item.id} item={item}>
            <Button variant="outline" size="sm" onClick={() => setChanging(item)}>
              <Pencil aria-hidden />
              {t(item.correction ? 'questions.changeCorrection' : 'questions.correct')}
            </Button>
          </AnswerCard>
        ))}
      </ul>
      <Pager page={page} totalPages={data.totalPages} onChange={setPage} />
      {changing && <CorrectionDialog item={changing} onClose={() => setChanging(null)} />}
    </>
  )
}

/** What students of the teacher's classes asked the AI. Reported answers come first. */
export default function StudentQuestions() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const { data: classes, error, refetch } = useMyClasses()
  const selected = classes?.find(({ id }) => String(id) === params.get('class')) ?? classes?.[0]

  const show = (id) => setParams({ class: id }, { replace: true })
  // The student belongs to the class in the address.
  const studentId = selected && params.get('class') === String(selected.id) ? (params.get('student') ?? undefined) : undefined

  let content
  if (error && !classes) content = <ErrorState error={error} onRetry={refetch} />
  else if (!classes) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-64 rounded-2xl" />
  else if (!selected) {
    content = (
      <div className="rounded-2xl border bg-card shadow-sm">
        <EmptyState icon={BookOpen} title={t('materials.noClasses')} description={t('materials.noClassesText')} />
      </div>
    )
  } else {
    content = (
      <div className="space-y-4">
        <ClassSelect classes={classes} value={selected.id} onChange={show} />
        <ClassQuestions key={`${selected.id}-${studentId}`} classId={selected.id} studentId={studentId} onShowAll={() => show(selected.id)} />
      </div>
    )
  }
  return (
    <>
      <PageHeader title={t('nav.questions')} description={t('questions.teacherText')} />
      {content}
    </>
  )
}

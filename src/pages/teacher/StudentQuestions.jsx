import { BookOpen, MessageCircleQuestion, Pencil } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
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

function ClassQuestions({ classId }) {
  const { t } = useTranslation()
  const [page, setPage] = useState(0)
  const [changing, setChanging] = useState(null)
  const { data, error, refetch } = useClassQuestions({ classId, page })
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
  const [chosenId, setChosenId] = useState(null)
  const { data: classes, error, refetch } = useMyClasses()
  const selected = classes?.find(({ id }) => id === chosenId) ?? classes?.[0]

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
        <ClassSelect classes={classes} value={selected.id} onChange={setChosenId} />
        <ClassQuestions key={selected.id} classId={selected.id} />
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

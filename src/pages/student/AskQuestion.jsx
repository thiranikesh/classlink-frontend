import { Form, Formik } from 'formik'
import { BookOpen, Flag, MessageCircleQuestion } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import AnswerCard from '@/components/common/AnswerCard'
import ClassSelect from '@/components/common/ClassSelect'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import FormError from '@/components/common/FormError'
import FormField from '@/components/common/FormField'
import Notice from '@/components/common/Notice'
import PageHeader from '@/components/common/PageHeader'
import Pager from '@/components/common/Pager'
import SubmitButton from '@/components/common/SubmitButton'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useMyClasses } from '@/hooks/useMaterials'
import { useAllowance, useAsk, useMyQuestions, useReportAnswer } from '@/hooks/useQuestions'
import { errorMessage, showFormError } from '@/lib/errors'
import { askSchema, MAX_QUESTION } from '@/validation/questionSchemas'

/** The text box. The question stays in it when the AI does not answer. */
function AskForm({ tuitionClass, allowance, onAsked }) {
  const { t } = useTranslation()
  const { mutateAsync: ask } = useAsk()
  const submit = async ({ question }, helpers) => {
    helpers.setStatus(null)
    try {
      await ask({ classId: tuitionClass.id, question })
      helpers.resetForm()
      onAsked()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <Formik initialValues={{ question: '' }} validationSchema={askSchema} onSubmit={submit}>
      {({ isSubmitting, status }) => (
        <Form noValidate className="space-y-3 rounded-2xl border bg-card p-4 shadow-sm">
          <FormField name="question" label={t('questions.yourQuestion', { subject: tuitionClass.subject })} hint={t('questions.hint')} as="textarea" maxLength={MAX_QUESTION} disabled={isSubmitting} />
          <FormError message={status} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">{t('questions.left', { left: allowance.left, limit: allowance.limit })}</p>
            <SubmitButton busy={isSubmitting} disabled={isSubmitting || allowance.left === 0}>
              {t(isSubmitting ? 'questions.thinking' : 'questions.ask')}
            </SubmitButton>
          </div>
          <p className="text-xs text-muted-foreground">{t('questions.teacherSees')}</p>
        </Form>
      )}
    </Formik>
  )
}

function MyQuestions({ tuitionClass, page, onPage }) {
  const { t } = useTranslation()
  const { data, error, refetch } = useMyQuestions({ classId: tuitionClass.id, page })
  const { mutate: report, isPending } = useReportAnswer()
  if (error && !data) return <ErrorState error={error} onRetry={refetch} />
  if (!data) return <Skeleton role="status" aria-label={t('common.loading')} className="h-48 rounded-2xl" />
  if (!data.items.length) return <EmptyState icon={MessageCircleQuestion} title={t('questions.empty')} />
  const send = (id) => report(id, { onSuccess: () => toast.success(t('questions.reportSent')), onError: (failure) => toast.error(errorMessage(failure, t)) })
  return (
    <section>
      <h2 className="mb-3 font-semibold">{t('questions.mine')}</h2>
      <ul className="space-y-3">
        {data.items.map((item) => (
          <AnswerCard key={item.id} item={item}>
            {item.answer && !item.reported && !item.correction && (
              <Button variant="ghost" size="sm" disabled={isPending} onClick={() => send(item.id)}>
                <Flag aria-hidden />
                {t('questions.report')}
              </Button>
            )}
          </AnswerCard>
        ))}
      </ul>
      <Pager page={page} totalPages={data.totalPages} onChange={onPage} />
    </section>
  )
}

/** Students ask the AI about the subject of one of their classes. */
export default function AskQuestion() {
  const { t } = useTranslation()
  const [chosenId, setChosenId] = useState(null)
  const [page, setPage] = useState(0)
  const classes = useMyClasses()
  const allowance = useAllowance()
  const selected = classes.data?.find(({ id }) => id === chosenId) ?? classes.data?.[0]
  const failed = [classes, allowance].find(({ data, error }) => error && !data)

  let content
  if (failed) content = <ErrorState error={failed.error} onRetry={failed.refetch} />
  else if (!classes.data || !allowance.data) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-64 rounded-2xl" />
  else if (!selected) {
    content = (
      <div className="rounded-2xl border bg-card shadow-sm">
        <EmptyState icon={BookOpen} title={t('materials.noClasses')} description={t('materials.noClassesText')} />
      </div>
    )
  } else {
    content = (
      <div className="max-w-3xl space-y-5">
        <ClassSelect
          classes={classes.data}
          value={selected.id}
          onChange={(id) => {
            setChosenId(id)
            setPage(0)
          }}
        />
        {allowance.data.enabled ? <AskForm key={selected.id} tuitionClass={selected} allowance={allowance.data} onAsked={() => setPage(0)} /> : <Notice>{t('questions.off')}</Notice>}
        <MyQuestions key={`list-${selected.id}`} tuitionClass={selected} page={page} onPage={setPage} />
      </div>
    )
  }
  return (
    <>
      <PageHeader title={t('nav.ask')} description={t('questions.text')} />
      {content}
    </>
  )
}

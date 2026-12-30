import { ArrowLeft, CalendarClock, ClipboardList, ListChecks, Pencil, Plus, Printer, RefreshCw, Send, Sparkles, Trash2, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import Notice from '@/components/common/Notice'
import PageHeader from '@/components/common/PageHeader'
import QuestionCard from '@/components/common/QuestionCard'
import StatusBadge from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useSaveTest, useTest } from '@/hooks/useOnlineTests'
import { errorMessage } from '@/lib/errors'
import { formatDateTime } from '@/lib/format'
import { canEditTest, testStatus } from '@/lib/onlineTests'
import { HOME } from '@/routes/navigation'
import { MAX_QUESTIONS } from '@/validation/testSchemas'
import AiQuestionsDialog from './AiQuestionsDialog'
import QuestionDialog from './QuestionDialog'
import TestDialog from './TestDialog'
import { ClosingDialog, DeleteTestDialog, OpenTestDialog, TakeBackDialog } from './TestDialogs'

/** One online test. Its teacher writes and opens it, and the owner and office only look. */
export default function TestDetails() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { user } = useAuth()
  const isTeacher = user.role === 'TEACHER'
  const { data, error, refetch } = useTest(id)
  const { mutate: save, isPending: isSaving } = useSaveTest()
  /** The open dialog: { name, index } */
  const [dialog, setDialog] = useState(null)
  const close = () => setDialog(null)
  /** What the teacher last asked the AI for. */
  const [aiChoices, setAiChoices] = useState(null)

  const test = data?.test
  const classPage = isTeacher ? '/teacher/exams' : `${HOME[user.role]}/classes`
  const backTo = !test ? classPage : isTeacher ? `${classPage}?class=${test.classId}` : `${classPage}/${test.classId}`
  const back = (
    <Link to={backTo} className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
      <ArrowLeft className="size-4" aria-hidden />
      {isTeacher ? t('nav.exams') : (test?.className ?? t('nav.classes'))}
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

  const { questions } = data
  const isDraft = test.state === 'DRAFT'
  const isWaiting = test.state === 'SCHEDULED' || test.state === 'OPEN'
  const canEdit = isTeacher && canEditTest(test)
  const removeQuestion = (index) =>
    save(
      { ...test, questions: questions.filter((_, i) => i !== index) },
      { onSuccess: () => toast.success(t('tests.questionRemoved')), onError: (failure) => toast.error(errorMessage(failure, t)) },
    )
  const facts = [
    [t('tests.opens'), formatDateTime(test.opensAt)],
    [t('tests.closes'), formatDateTime(test.closesAt)],
    [t('tests.minutes'), test.minutes],
    [t('exams.total'), test.totalMarks],
    ...(isDraft ? [] : [[t('tests.started'), test.started], [t('tests.submitted'), test.submitted]]),
  ]
  const actions = isTeacher && [
    canEdit && ['edit', Pencil, 'common.edit'],
    isWaiting && test.started > 0 && ['closing', CalendarClock, 'tests.changeClosing'],
    !isDraft && !test.started && !test.examId && ['takeBack', Undo2, 'tests.takeBack'],
    !test.started && ['delete', Trash2, 'tests.delete'],
  ]
  return (
    <>
      {back}
      <PageHeader title={test.title} description={test.className}>
        <StatusBadge status={testStatus(test)} />
        {actions &&
          actions.filter(Boolean).map(([name, Icon, label]) => (
            <Button key={name} variant="outline" onClick={() => setDialog({ name })}>
              <Icon aria-hidden />
              {t(label)}
            </Button>
          ))}
        {questions.length > 0 && (
          <Button asChild variant="outline">
            <Link to={`${HOME[user.role]}/tests/${test.id}/print`}>
              <Printer aria-hidden />
              {t('print.title')}
            </Link>
          </Button>
        )}
        {canEdit && isDraft && questions.length > 0 && (
          <Button onClick={() => setDialog({ name: 'open' })}>
            <Send aria-hidden />
            {t('tests.openToClass')}
          </Button>
        )}
        {test.examId && (
          <Button asChild>
            <Link to={`${HOME[user.role]}/exams/${test.examId}`}>
              <ClipboardList aria-hidden />
              {t('tests.seeMarks')}
            </Link>
          </Button>
        )}
      </PageHeader>
      <div className="space-y-4">
        {canEdit && <Notice>{t(isDraft ? 'tests.draftText' : 'tests.openEditText')}</Notice>}
        {isTeacher && isWaiting && test.started > 0 && <Notice>{t('tests.lockedText')}</Notice>}
        {test.state === 'CLOSED' && <Notice>{t('tests.marking')}</Notice>}
        {isTeacher && test.state === 'MARKED' && <Notice>{t('tests.markedText')}</Notice>}
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-2xl border bg-card p-4 shadow-sm lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold">{t('tests.questionCount', { questions: questions.length })}</h2>
            {canEdit && questions.length < MAX_QUESTIONS && (
              <div className="flex flex-wrap gap-2">
                {isDraft && (
                  <Button size="sm" variant="outline" onClick={() => setDialog({ name: 'ai', index: questions.length })}>
                    <Sparkles aria-hidden />
                    {t('tests.aiWrite')}
                  </Button>
                )}
                <Button size="sm" onClick={() => setDialog({ name: 'question', index: questions.length })}>
                  <Plus aria-hidden />
                  {t('tests.addQuestion')}
                </Button>
              </div>
            )}
          </div>
          {questions.length ? (
            <ol className="space-y-3">
              {questions.map((question, i) => (
                <QuestionCard key={question.id} number={i + 1} question={question}>
                  {canEdit && (
                    <>
                      {isDraft && (
                        <Button variant="ghost" size="icon-sm" aria-label={t('tests.aiReplaceTitle', { number: i + 1 })} title={t('tests.aiReplace')} onClick={() => setDialog({ name: 'ai', index: i })}>
                          <RefreshCw />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon-sm" aria-label={t('tests.editNumber', { number: i + 1 })} onClick={() => setDialog({ name: 'question', index: i })}>
                        <Pencil />
                      </Button>
                      <Button variant="ghost" size="icon-sm" disabled={isSaving} aria-label={t('tests.removeNumber', { number: i + 1 })} onClick={() => removeQuestion(i)}>
                        <Trash2 />
                      </Button>
                    </>
                  )}
                </QuestionCard>
              ))}
            </ol>
          ) : (
            <div className="rounded-2xl border bg-card shadow-sm">
              <EmptyState icon={ListChecks} title={t('tests.noQuestions')} description={canEdit ? t('tests.noQuestionsText') : undefined} />
            </div>
          )}
        </section>
      </div>
      {dialog?.name === 'edit' && <TestDialog test={test} questions={questions} onClose={close} />}
      {dialog?.name === 'question' && <QuestionDialog test={test} questions={questions} index={dialog.index} onClose={close} />}
      {dialog?.name === 'ai' && <AiQuestionsDialog test={test} questions={questions} index={dialog.index} choices={aiChoices} onChoices={setAiChoices} onClose={close} />}
      {dialog?.name === 'open' && <OpenTestDialog test={test} onClose={close} />}
      {dialog?.name === 'closing' && <ClosingDialog test={test} onClose={close} />}
      {dialog?.name === 'takeBack' && <TakeBackDialog test={test} onClose={close} />}
      {dialog?.name === 'delete' && <DeleteTestDialog test={test} to={backTo} onClose={close} />}
    </>
  )
}

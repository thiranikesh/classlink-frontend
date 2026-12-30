import { ArrowLeft, CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import Notice from '@/components/common/Notice'
import PageHeader from '@/components/common/PageHeader'
import SubmitButton from '@/components/common/SubmitButton'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useMyTests, useStartTest } from '@/hooks/useOnlineTests'
import { errorMessage } from '@/lib/errors'
import { formatDateTime } from '@/lib/format'
import TestPaper from './TestPaper'

/** The most the backend gives at once. */
const ALL = 100

/** The rules, shown before the time starts to run. */
function StartTest({ id, onStart }) {
  const { t } = useTranslation()
  const { data, error, refetch } = useMyTests({ page: 0, size: ALL })
  const { mutate: start, isPending } = useStartTest()
  if (error && !data) return <ErrorState error={error} onRetry={refetch} />
  if (!data) return <Skeleton role="status" aria-label={t('common.loading')} className="h-64 rounded-2xl" />
  const test = data.items.find((found) => String(found.id) === id)
  if (!test) return <ErrorState error={{ code: 'TEST_NOT_FOUND' }} onRetry={refetch} />

  const { title, className, state, minutes, questionCount, totalMarks, opensAt, closesAt } = test
  const canStart = state === 'OPEN' || state === 'STARTED'
  const begin = () => start(id, { onSuccess: onStart, onError: (failure) => toast.error(errorMessage(failure, t)) })
  return (
    <>
      <PageHeader title={title} description={className} />
      <section className="max-w-2xl space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
        <p className="font-medium">{t('tests.facts', { questions: questionCount, minutes, marks: totalMarks })}</p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm">
          <li>{t('tests.ruleOnce')}</li>
          <li>{t('tests.ruleTime', { minutes, time: formatDateTime(closesAt) })}</li>
          <li>{t('tests.ruleSaved')}</li>
        </ul>
        {canStart ? (
          <SubmitButton type="button" busy={isPending} onClick={begin} size="lg" className="w-full sm:w-auto">
            {t(state === 'OPEN' ? 'tests.startNow' : 'tests.continue')}
          </SubmitButton>
        ) : (
          <Notice>{state === 'SCHEDULED' ? t('tests.opensOn', { time: formatDateTime(opensAt) }) : t('tests.cannotStart')}</Notice>
        )}
      </section>
    </>
  )
}

/** Shows the rules, then the questions, then that it is finished. */
export default function TakeTest() {
  const { t } = useTranslation()
  const { id } = useParams()
  const [paper, setPaper] = useState(null)
  /** Set at the end: { timeUp, unsaved } */
  const [finished, setFinished] = useState(null)

  if (finished) {
    return (
      <div className="rounded-2xl border bg-card shadow-sm" role="status">
        <EmptyState icon={CircleCheck} title={t(finished.timeUp ? 'tests.timeUp' : 'tests.handedIn')} description={t('tests.waiting')}>
          {finished.unsaved && <Notice>{t('tests.lastAnswersLost')}</Notice>}
          <Button asChild className="mt-4">
            <Link to="/student/tests">{t('tests.all')}</Link>
          </Button>
        </EmptyState>
      </div>
    )
  }
  if (paper) return <TestPaper paper={paper} onFinish={setFinished} />
  return (
    <>
      <Link to="/student/tests" className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
        <ArrowLeft className="size-4" aria-hidden />
        {t('nav.tests')}
      </Link>
      <StartTest id={id} onStart={setPaper} />
    </>
  )
}

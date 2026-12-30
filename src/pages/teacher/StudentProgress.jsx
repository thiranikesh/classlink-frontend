import { ArrowLeft, ClipboardList, MessageCircleQuestion, MessagesSquare } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import HelpReasons from '@/components/common/HelpReasons'
import PageHeader from '@/components/common/PageHeader'
import Pager from '@/components/common/Pager'
import QuestionCard from '@/components/common/QuestionCard'
import ResultCard from '@/components/common/ResultCard'
import ResultsChart from '@/components/common/ResultsChart'
import StatTiles from '@/components/common/StatTiles'
import Trend from '@/components/common/Trend'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useStudentResults } from '@/hooks/useExams'
import { useStudentProgress } from '@/hooks/useProgress'
import { formatDate } from '@/lib/format'
import { formatPercent } from '@/lib/marks'

function StudentResults({ classId, studentId }) {
  const { t } = useTranslation()
  const [page, setPage] = useState(0)
  const { data, error, refetch } = useStudentResults({ classId, studentId, page, size: 12 })
  let content
  if (error && !data) content = <ErrorState error={error} onRetry={refetch} />
  else if (!data) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-48 rounded-2xl" />
  else if (!data.items.length) {
    content = (
      <div className="rounded-2xl border bg-card shadow-sm">
        <EmptyState icon={ClipboardList} title={t('results.empty')} />
      </div>
    )
  } else {
    content = (
      <div className="space-y-3">
        {data.items.filter(({ absent }) => !absent).length > 1 && (
          <div className="max-w-lg rounded-2xl border bg-card p-4 shadow-sm">
            <ResultsChart results={data.items} />
          </div>
        )}
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {data.items.map((result) => (
            <ResultCard key={result.examId} result={{ ...result, topThree: [] }} />
          ))}
        </ul>
        <Pager page={page} totalPages={data.totalPages} onChange={setPage} />
      </div>
    )
  }
  return (
    <section>
      <h2 className="mb-3 font-semibold">{t('progress.results')}</h2>
      {content}
    </section>
  )
}

/** What to explain again. Each test can be opened, because one can have many questions. */
function Mistakes({ tests }) {
  const { t } = useTranslation()
  if (!tests.length) return null
  return (
    <section>
      <h2 className="font-semibold">{t('progress.mistakes')}</h2>
      <p className="mb-3 text-sm text-muted-foreground">{t('progress.mistakesText')}</p>
      <div className="space-y-3">
        {tests.map(({ testId, title, date, questionCount, wrong }) =>
          wrong.length ? (
            <details key={testId} className="rounded-2xl border bg-card p-4 shadow-sm">
              <summary className="cursor-pointer rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="font-medium wrap-anywhere">{title}</span>
                <span className="block text-sm text-muted-foreground">{`${formatDate(date)} · ${t('progress.wrongCount', { wrong: wrong.length, all: questionCount })}`}</span>
              </summary>
              <ol className="mt-4 space-y-3">
                {wrong.map((question, i) => (
                  <QuestionCard key={question.id} number={i + 1} question={question} forTeacher />
                ))}
              </ol>
            </details>
          ) : (
            <div key={testId} className="rounded-2xl border bg-card p-4 shadow-sm">
              <p className="font-medium wrap-anywhere">{title}</p>
              <p className="text-sm text-success">{`${formatDate(date)} · ${t('progress.allRight')}`}</p>
            </div>
          ),
        )}
      </div>
    </section>
  )
}

/** One student in one class of the teacher. Results from other classes are not shown. */
export default function StudentProgress() {
  const { t } = useTranslation()
  const { classId, studentId } = useParams()
  const { data, error, refetch } = useStudentProgress({ classId, studentId })
  const back = (
    <Link to={`/teacher/progress?class=${classId}`} className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
      <ArrowLeft className="size-4" aria-hidden />
      {t('nav.progress')}
    </Link>
  )
  if (!data) {
    return (
      <>
        {back}
        {error ? <ErrorState error={error} onRetry={refetch} /> : <Skeleton role="status" aria-label={t('common.loading')} className="h-96 rounded-2xl" />}
      </>
    )
  }
  const { className, progress, tests, questionsAsked } = data
  return (
    <>
      {back}
      <PageHeader title={progress.fullName} description={`${progress.studentNo} · ${className}`}>
        <Button asChild variant="outline">
          <Link to={`/teacher/messages/new?class=${classId}&student=${studentId}`}>
            <MessagesSquare aria-hidden />
            {t('messages.messageParent')}
          </Link>
        </Button>
      </PageHeader>
      <div className="space-y-6">
        {progress.reasons.length > 0 && (
          <div className="rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3">
            <p className="mb-1 text-sm font-semibold">{t('progress.mayNeedHelp')}</p>
            <HelpReasons progress={progress} />
          </div>
        )}
        <StatTiles
            inline
            items={[
              { label: t('progress.average'), value: formatPercent(progress.average) },
              { label: t('progress.latest'), value: formatPercent(progress.latest), note: progress.change !== null && <Trend change={progress.change} /> },
              { label: t('progress.taken'), value: `${progress.taken} / ${progress.taken + progress.missed}` },
              {
                label: t('progress.questionsAsked'),
                value: questionsAsked,
                note: questionsAsked > 0 && (
                  <Link to={`/teacher/questions?class=${classId}&student=${studentId}`} className="inline-flex items-center gap-1 rounded-sm font-medium text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                    <MessageCircleQuestion className="size-3.5 shrink-0" aria-hidden />
                    {t('progress.readQuestions')}
                  </Link>
                ),
              },
            ]}
          />
        <StudentResults classId={classId} studentId={studentId} />
        <Mistakes tests={tests} />
      </div>
    </>
  )
}

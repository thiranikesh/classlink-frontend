import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import QuestionCard from '@/components/common/QuestionCard'
import { Skeleton } from '@/components/ui/skeleton'
import { useReview } from '@/hooks/useOnlineTests'

/** The student's own answers beside the correct ones, after the marks are published (TST-8). */
export default function TestReview() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { data, error, refetch } = useReview(id)

  let content
  if (error && !data) content = <ErrorState error={error} onRetry={refetch} />
  else if (!data) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-64 rounded-2xl" />
  else {
    const correct = data.questions.filter(({ choice, correctOption }) => choice === correctOption).length
    content = (
      <>
        <PageHeader title={data.title} description={`${data.className} · ${t('tests.correctCount', { correct, all: data.questions.length })}`} />
        <ol className="space-y-3">
          {data.questions.map((question, i) => (
            <QuestionCard key={question.id} number={i + 1} question={question} />
          ))}
        </ol>
      </>
    )
  }
  return (
    <>
      <Link to="/student/tests" className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
        <ArrowLeft className="size-4" aria-hidden />
        {t('nav.tests')}
      </Link>
      {content}
    </>
  )
}

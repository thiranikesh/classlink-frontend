import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import ErrorState from '@/components/common/ErrorState'
import ResultCard from '@/components/common/ResultCard'
import { Skeleton } from '@/components/ui/skeleton'
import { useResults } from '@/hooks/useExams'

/** The newest marks, on the first page of students and parents. */
export default function LatestResults({ studentId, to }) {
  const { t } = useTranslation()
  const { data, error, refetch } = useResults({ studentId, page: 0, size: 3 })

  let content
  if (error && !data) content = <ErrorState error={error} onRetry={refetch} />
  else if (!data) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-32 rounded-2xl" />
  else if (!data.items.length) content = <p className="rounded-2xl border bg-card px-4 py-5 text-sm text-muted-foreground shadow-sm">{t('results.empty')}</p>
  else {
    content = (
      <ul className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((result) => (
          <ResultCard key={result.examId} result={result} />
        ))}
      </ul>
    )
  }
  return (
    <section className="mb-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-semibold">{t('results.latest')}</h2>
        <Link to={to} className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
          {t('results.all')}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      {content}
    </section>
  )
}

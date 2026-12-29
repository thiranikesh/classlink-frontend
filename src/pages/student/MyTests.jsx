import { ChevronLeft, ChevronRight, ListChecks } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import TestCard from '@/components/common/TestCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useMyTests } from '@/hooks/useOnlineTests'

export default function MyTests() {
  const { t } = useTranslation()
  const [page, setPage] = useState(0)
  const { data, error, refetch } = useMyTests({ page })

  let content
  if (error && !data) content = <ErrorState error={error} onRetry={refetch} />
  else if (!data) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-64 rounded-2xl" />
  else if (!data.items.length) {
    content = (
      <div className="rounded-2xl border bg-card shadow-sm">
        <EmptyState icon={ListChecks} title={t('tests.empty')} description={t('tests.emptyText')} />
      </div>
    )
  } else {
    content = (
      <ul className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((test) => (
          <TestCard key={test.id} test={test} />
        ))}
      </ul>
    )
  }
  return (
    <>
      <PageHeader title={t('nav.tests')} description={t('tests.studentText')} />
      {content}
      {data?.totalPages > 1 && (
        <nav aria-label={t('common.pages')} className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>{t('common.pageOf', { page: page + 1, total: data.totalPages })}</span>
          <span className="flex gap-2">
            <Button variant="outline" size="icon-sm" aria-label={t('common.previousPage')} disabled={page === 0} onClick={() => setPage(page - 1)}>
              <ChevronLeft />
            </Button>
            <Button variant="outline" size="icon-sm" aria-label={t('common.nextPage')} disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>
              <ChevronRight />
            </Button>
          </span>
        </nav>
      )}
    </>
  )
}

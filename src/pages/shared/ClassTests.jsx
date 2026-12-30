import { ListChecks, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import StatusBadge from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { useTests } from '@/hooks/useOnlineTests'
import { formatDateTime } from '@/lib/format'
import { canEditTest, testStatus } from '@/lib/onlineTests'
import TestDialog from './TestDialog'

/** The online tests of one class. The link leads to the page with the questions. */
export default function ClassTests({ classId, base, canManage }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [adding, setAdding] = useState(false)
  const query = useTests({ classId, page })
  const columns = [
    {
      key: 'title',
      header: t('tests.test'),
      className: 'whitespace-normal',
      cell: (test) => (
        <>
          <Link to={`${base}/tests/${test.id}`} className="rounded-sm font-medium text-primary outline-none wrap-anywhere hover:underline focus-visible:ring-2 focus-visible:ring-ring">
            {test.title}
          </Link>
          <p className="text-xs text-muted-foreground">
            {formatDateTime(test.opensAt)} · {t('tests.questionCount', { questions: test.questionCount })}
          </p>
        </>
      ),
    },
    {
      key: 'status',
      header: t('fields.status'),
      className: 'text-right',
      cell: (test) => (
        <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center sm:justify-end">
          <StatusBadge status={testStatus(test)} />
          {canManage && canEditTest(test) && (
            <Button asChild variant="outline" size="sm">
              <Link to={`${base}/tests/${test.id}`} aria-label={t('tests.editOne', { title: test.title })}>
                <Pencil aria-hidden />
                {t('common.edit')}
              </Link>
            </Button>
          )}
        </div>
      ),
    },
  ]
  return (
    <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5">
        <h2 className="font-semibold">{t('tests.list')}</h2>
        {canManage && (
          <Button size="sm" onClick={() => setAdding(true)}>
            <Plus aria-hidden />
            {t('tests.add')}
          </Button>
        )}
      </header>
      <DataTable
        columns={columns}
        query={query}
        onPageChange={setPage}
        empty={<EmptyState icon={ListChecks} title={t('tests.empty')} description={t(canManage ? 'tests.emptyManage' : 'tests.emptyText')} />}
      />
      {adding && <TestDialog classId={classId} onClose={() => setAdding(false)} onSaved={(test) => navigate(`${base}/tests/${test.id}`)} />}
    </section>
  )
}

import { ClipboardList, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import StatusBadge from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { useExams } from '@/hooks/useExams'
import { formatDate } from '@/lib/format'
import ExamDialog from './ExamDialog'

/** The exams of one class. The link leads to the page with the marks. */
export default function ClassExams({ classId, base, canManage }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [adding, setAdding] = useState(false)
  const query = useExams({ classId, page })
  const columns = [
    {
      key: 'title',
      header: t('exams.exam'),
      className: 'whitespace-normal',
      cell: (exam) => (
        <>
          <Link to={`${base}/exams/${exam.id}`} className="rounded-sm font-medium text-primary outline-none wrap-anywhere hover:underline focus-visible:ring-2 focus-visible:ring-ring">
            {exam.title}
          </Link>
          <p className="text-xs text-muted-foreground">
            {formatDate(exam.examDate)} · {t('exams.outOf', { total: exam.totalMarks })}
          </p>
        </>
      ),
    },
    { key: 'status', header: t('fields.status'), className: 'text-right', cell: (exam) => <StatusBadge status={exam.status} /> },
  ]
  return (
    <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5">
        <h2 className="font-semibold">{t('exams.list')}</h2>
        {canManage && (
          <Button size="sm" onClick={() => setAdding(true)}>
            <Plus aria-hidden />
            {t('exams.add')}
          </Button>
        )}
      </header>
      <DataTable
        columns={columns}
        query={query}
        onPageChange={setPage}
        empty={<EmptyState icon={ClipboardList} title={t('exams.empty')} description={t(canManage ? 'exams.emptyManage' : 'exams.emptyText')} />}
      />
      {adding && <ExamDialog classId={classId} exam={{}} onClose={() => setAdding(false)} onSaved={(exam) => navigate(`${base}/exams/${exam.id}`)} />}
    </section>
  )
}

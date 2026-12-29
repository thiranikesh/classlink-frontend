import { BookOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import ClassSelect from '@/components/common/ClassSelect'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import { Skeleton } from '@/components/ui/skeleton'
import { useMyClasses } from '@/hooks/useMaterials'
import ClassExams from '@/pages/shared/ClassExams'
import ClassTests from '@/pages/shared/ClassTests'

/** The chosen class is kept in the address, so that going back from an exam shows the same class. */
export default function Exams() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const { data: classes, error, refetch } = useMyClasses()
  const selected = classes?.find(({ id }) => String(id) === params.get('class')) ?? classes?.[0]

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
        <ClassSelect classes={classes} value={selected.id} onChange={(id) => setParams({ class: id }, { replace: true })} />
        <ClassExams key={selected.id} classId={selected.id} base="/teacher" canManage />
        <ClassTests key={`tests-${selected.id}`} classId={selected.id} base="/teacher" canManage />
      </div>
    )
  }
  return (
    <>
      <PageHeader title={t('nav.exams')} description={t('exams.text')} />
      {content}
    </>
  )
}

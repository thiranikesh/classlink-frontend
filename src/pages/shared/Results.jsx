import { ClipboardList, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ChildPicker from '@/components/common/ChildPicker'
import ClassSelect from '@/components/common/ClassSelect'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import ResultCard from '@/components/common/ResultCard'
import ResultsChart from '@/components/common/ResultsChart'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useResults } from '@/hooks/useExams'
import { useChildren } from '@/hooks/useTimetable'

/** The most the backend gives at once. */
const ALL = 100

function ClassResults({ results }) {
  const [chosenId, setChosenId] = useState(null)
  const classes = [...new Map(results.map(({ classId, className }) => [classId, { id: classId, name: className }])).values()]
  const classId = chosenId ?? classes[0].id
  const shown = results.filter((result) => result.classId === classId)
  return (
    <div className="space-y-4">
      {classes.length > 1 && <ClassSelect classes={classes} value={classId} onChange={setChosenId} />}
      {shown.filter(({ absent }) => !absent).length > 1 && (
        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <ResultsChart key={classId} results={shown} />
        </div>
      )}
      <ul className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((result) => (
          <ResultCard key={result.examId} result={result} />
        ))}
      </ul>
    </div>
  )
}

/** Published marks for students, and for parents who choose a child. */
export default function Results() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const isParent = user.role === 'PARENT'
  const [childId, setChildId] = useState(null)
  const children = useChildren(isParent)
  const studentId = isParent ? (childId ?? children.data?.[0]?.id) : undefined
  const results = useResults({ studentId, page: 0, size: ALL }, !isParent || studentId !== undefined)

  let content
  if (isParent && children.error && !children.data) content = <ErrorState error={children.error} onRetry={children.refetch} />
  else if (isParent && children.data?.length === 0) content = <EmptyState icon={UsersRound} title={t('timetable.noChildren')} />
  else if (results.error && !results.data) content = <ErrorState error={results.error} onRetry={results.refetch} />
  else if (!results.data) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-64 rounded-2xl" />
  else if (!results.data.items.length) {
    content = (
      <div className="rounded-2xl border bg-card shadow-sm">
        <EmptyState icon={ClipboardList} title={t('results.empty')} description={t('results.emptyText')} />
      </div>
    )
  } else content = <ClassResults key={studentId} results={results.data.items} />
  return (
    <>
      <PageHeader title={t('nav.results')} description={t('results.text')} />
      <ChildPicker childList={children.data} value={studentId} onChange={setChildId} />
      {content}
    </>
  )
}

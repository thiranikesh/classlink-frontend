import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/lib/format'
import StatusBadge from './StatusBadge'

const ACTIONS = { OPEN: 'start', STARTED: 'continue' }

/** One of the student's own tests, with the step that is possible now. */
export default function TestCard({ test }) {
  const { t } = useTranslation()
  const { id, className, title, opensAt, closesAt, minutes, questionCount, totalMarks, state, answersVisible } = test
  const action = ACTIONS[state]
  return (
    <li className="flex flex-col rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold wrap-anywhere">{title}</p>
          <p className="text-xs text-muted-foreground wrap-anywhere">{className}</p>
        </div>
        <StatusBadge status={state} />
      </div>
      <p className="mt-3 text-sm">{t('tests.facts', { questions: questionCount, minutes, marks: totalMarks })}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {state === 'SCHEDULED' ? t('tests.opensOn', { time: formatDateTime(opensAt) }) : t('tests.closesOn', { time: formatDateTime(closesAt) })}
      </p>
      {action && (
        <Button asChild className="mt-4">
          <Link to={`/student/tests/${id}`}>{t(`tests.${action}`)}</Link>
        </Button>
      )}
      {answersVisible && (
        <Button asChild variant="outline" className="mt-4">
          <Link to={`/student/tests/${id}/review`}>{t('tests.seeAnswers')}</Link>
        </Button>
      )}
      {state === 'DONE' && !answersVisible && <p className="mt-3 text-xs text-muted-foreground">{t('tests.waiting')}</p>}
    </li>
  )
}

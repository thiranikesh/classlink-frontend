import { Trophy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDate } from '@/lib/format'
import { formatMarks } from '@/lib/marks'
import { cn } from '@/lib/utils'

/** One published result. The first three places are there only when the institute shows ranks (EXM-6). */
export default function ResultCard({ result }) {
  const { t } = useTranslation()
  const { title, className, examDate, totalMarks, marks, absent, grade, average, rank, ranked, topThree } = result
  return (
    <li className="flex flex-col rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold wrap-anywhere">{title}</p>
          <p className="text-xs text-muted-foreground wrap-anywhere">
            {className} · {formatDate(examDate)}
          </p>
        </div>
        {grade && (
          <span aria-label={t('results.grade', { grade })} className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-lg font-semibold text-primary">
            {grade}
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-semibold tabular-nums">
        {absent ? (
          t('exams.absent')
        ) : (
          <>
            {formatMarks(marks)} <span className="text-base font-normal text-muted-foreground">/ {totalMarks}</span>
          </>
        )}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {[average !== null && `${t('results.average')} ${formatMarks(average)}`, rank !== null && t('results.rank', { rank, ranked })].filter(Boolean).join(' · ')}
      </p>
      {topThree.length > 0 && (
        <div className="mt-3 border-t pt-3">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium">
            <Trophy className="size-3.5 text-warning" aria-hidden />
            {t('results.topThree')}
          </p>
          <ol className="space-y-1 text-sm">
            {topThree.map((place, i) => (
              <li key={i} className={cn('flex items-baseline gap-2 rounded-md px-2 py-0.5', place.own && 'bg-accent font-medium')}>
                <span className="w-4 tabular-nums text-muted-foreground">{place.rank}</span>
                <span className="min-w-0 flex-1 wrap-anywhere">{place.name}</span>
                <span className="tabular-nums">{formatMarks(place.marks)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </li>
  )
}

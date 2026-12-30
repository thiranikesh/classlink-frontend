import { useTranslation } from 'react-i18next'
import { percentage } from '@/lib/marks'
import PercentChart from './PercentChart'

/** A student's results in one class over time, compared with the class average (EXM-9). Give the newest first. */
export default function ResultsChart({ results }) {
  const { t } = useTranslation()
  const points = results
    .filter((result) => !result.absent)
    .reverse()
    .map(({ examId, title, examDate, marks, average, totalMarks }) => ({
      key: examId,
      title,
      date: examDate,
      own: percentage(marks, totalMarks),
      mean: average === null ? null : percentage(average, totalMarks),
    }))
  return <PercentChart title={t('results.chart')} ownLabel={t('results.student')} meanLabel={t('results.average')} points={points} />
}

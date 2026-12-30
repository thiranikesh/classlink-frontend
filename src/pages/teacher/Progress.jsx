import { BookOpen, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import ClassSelect from '@/components/common/ClassSelect'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import HelpReasons from '@/components/common/HelpReasons'
import PageHeader from '@/components/common/PageHeader'
import PercentChart from '@/components/common/PercentChart'
import SearchInput from '@/components/common/SearchInput'
import StatTiles from '@/components/common/StatTiles'
import Trend from '@/components/common/Trend'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useMyClasses } from '@/hooks/useMaterials'
import { useClassProgress } from '@/hooks/useProgress'
import { formatPercent } from '@/lib/marks'

const CHART_EXAMS = 20
const HEAD = 'px-2 text-right text-xs font-medium text-muted-foreground sm:px-4'
const CELL = 'px-2 py-3 text-right tabular-nums sm:px-4'

/** Students without any marks always come last. The server already puts those who need help first. */
const byAverage = (direction) => (a, b) => (a.average === null) - (b.average === null) || direction * (a.average - b.average)
const SORTS = { help: null, name: (a, b) => a.fullName.localeCompare(b.fullName), lowest: byAverage(1), highest: byAverage(-1) }

function StudentTable({ classId, students }) {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('help')
  const text = search.trim().toLowerCase()
  const found = students.filter(({ fullName, studentNo }) => `${fullName} ${studentNo}`.toLowerCase().includes(text))
  const shown = SORTS[sort] ? found.toSorted(SORTS[sort]) : found
  return (
    <section aria-label={t('nav.students')}>
      <div className="mb-3 flex flex-wrap gap-3">
        <SearchInput label={t('progress.search')} value={search} onChange={setSearch} />
        <Select value={sort} onValueChange={(next) => next && setSort(next)}>
          <SelectTrigger aria-label={t('progress.sort')} className="w-full bg-card sm:w-60">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.keys(SORTS).map((name) => (
              <SelectItem key={name} value={name}>
                {t(`progress.sorts.${name}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="rounded-2xl border bg-card shadow-sm">
        {shown.length === 0 ? (
          <EmptyState icon={UsersRound} title={t('progress.noMatch')} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-3 text-xs font-medium text-muted-foreground sm:px-4">{t('fields.student')}</TableHead>
                <TableHead className={HEAD}>{t('progress.average')}</TableHead>
                <TableHead className={HEAD}>{t('progress.latest')}</TableHead>
                <TableHead className={`${HEAD} hidden sm:table-cell`}>{t('progress.missed')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((student) => (
                <TableRow key={student.studentId}>
                  <TableCell className="space-y-1 px-3 py-3 whitespace-normal sm:px-4">
                    <Link to={`/teacher/progress/${classId}/students/${student.studentId}`} className="rounded-sm font-medium outline-none wrap-anywhere hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                      {student.fullName}
                    </Link>
                    <p className="text-xs text-muted-foreground">{student.studentNo}</p>
                    <HelpReasons progress={student} />
                  </TableCell>
                  <TableCell className={`${CELL} font-semibold`}>{formatPercent(student.average)}</TableCell>
                  <TableCell className={CELL}>
                    {formatPercent(student.latest)}
                    <div>
                      <Trend change={student.change} />
                    </div>
                  </TableCell>
                  <TableCell className={`${CELL} hidden sm:table-cell`}>{student.missed}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </section>
  )
}

function ClassProgress({ classId }) {
  const { t } = useTranslation()
  const { data, error, refetch } = useClassProgress(classId)
  if (error && !data) return <ErrorState error={error} onRetry={refetch} />
  if (!data) return <Skeleton role="status" aria-label={t('common.loading')} className="h-96 rounded-2xl" />
  const { students, exams, average, participation, needHelp } = data
  if (!students.length) {
    return (
      <div className="rounded-2xl border bg-card shadow-sm">
        <EmptyState icon={UsersRound} title={t('progress.noStudents')} description={t('progress.noStudentsText')} />
      </div>
    )
  }
  const points = exams.filter((exam) => exam.average !== null).map((exam) => ({ key: exam.examId, title: exam.title, date: exam.examDate, own: exam.average }))
  return (
    <div className="space-y-5">
      <div className="grid items-start gap-3 lg:grid-cols-2">
        <StatTiles
          items={[
            { label: t('progress.students'), value: students.length },
            { label: t('progress.needHelp'), value: needHelp },
            { label: t('progress.classAverage'), value: formatPercent(average) },
            { label: t('progress.participation'), value: formatPercent(participation), note: t('progress.participationText') },
          ]}
        />
        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          {points.length > 1 ? (
            <PercentChart title={t('progress.chart')} ownLabel={t('progress.classAverage')} points={points.slice(-CHART_EXAMS)} />
          ) : (
            <p className="text-sm text-muted-foreground">{t('progress.noChart')}</p>
          )}
        </div>
      </div>
      <StudentTable classId={classId} students={students} />
      <p className="text-xs text-muted-foreground">{t('progress.rules')}</p>
    </div>
  )
}

/** How the students of the teacher's classes are doing. The chosen class is kept in the address. */
export default function Progress() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const { data: classes, error, refetch } = useMyClasses()
  const selected = classes?.find(({ id }) => String(id) === params.get('class')) ?? classes?.[0]

  let content
  if (error && !classes) content = <ErrorState error={error} onRetry={refetch} />
  else if (!classes) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-96 rounded-2xl" />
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
        <ClassProgress key={selected.id} classId={selected.id} />
      </div>
    )
  }
  return (
    <>
      <PageHeader title={t('nav.progress')} description={t('progress.text')} />
      {content}
    </>
  )
}

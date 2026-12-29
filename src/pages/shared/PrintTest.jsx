import { ArrowLeft, FileText, ListChecks, Printer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import { AnswerSheet, QuestionPaper } from '@/components/common/PrintedTest'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useTest } from '@/hooks/useOnlineTests'
import { HOME } from '@/routes/navigation'

const SHEETS = [
  { name: 'paper', icon: FileText },
  { name: 'answers', icon: ListChecks },
]

/** The test on paper. The browser makes the PDF, because it joins Sinhala letters correctly. */
export default function PrintTest() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { user } = useAuth()
  const { data, error, refetch } = useTest(id)
  const [sheet, setSheet] = useState('paper')

  // Browsers suggest the title of the page as the name of the file.
  const fileName = data && `${data.test.title} - ${t(`print.${sheet}`)}`
  useEffect(() => {
    if (!fileName) return undefined
    const before = document.title
    document.title = fileName
    return () => {
      document.title = before
    }
  }, [fileName])

  const Sheet = sheet === 'paper' ? QuestionPaper : AnswerSheet
  let content
  if (error && !data) content = <ErrorState error={error} onRetry={refetch} />
  else if (!data) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-96 rounded-2xl" />
  else if (!data.questions.length) content = <EmptyState icon={ListChecks} title={t('tests.noQuestions')} />
  else {
    content = (
      <>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div role="group" aria-label={t('print.choose')} className="flex flex-wrap gap-2">
            {SHEETS.map(({ name, icon: Icon }) => (
              <Button key={name} variant={sheet === name ? 'secondary' : 'outline'} aria-pressed={sheet === name} onClick={() => setSheet(name)}>
                <Icon aria-hidden />
                {t(`print.${name}`)}
              </Button>
            ))}
          </div>
          <Button onClick={() => window.print()}>
            <Printer aria-hidden />
            {t('print.button')}
          </Button>
        </div>
        <div className="mx-auto max-w-[210mm] rounded-2xl border bg-white p-5 shadow-sm sm:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
          <Sheet instituteName={user.instituteName} test={data.test} questions={data.questions} />
        </div>
      </>
    )
  }
  return (
    <>
      <div className="print:hidden">
        <Link to={`${HOME[user.role]}/tests/${id}`} className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
          <ArrowLeft className="size-4" aria-hidden />
          {data?.test.title ?? t('common.back')}
        </Link>
        <PageHeader title={t('print.title')} description={t('print.text')} />
      </div>
      {content}
    </>
  )
}

import { ArrowLeft, Pencil } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useClass } from '@/hooks/useClasses'
import { formatDate, formatMoney } from '@/lib/format'
import ClassExams from '@/pages/shared/ClassExams'
import ClassTests from '@/pages/shared/ClassTests'
import ClassMaterials from '@/pages/shared/ClassMaterials'
import { HOME } from '@/routes/navigation'
import ClassDialog from './ClassDialog'
import ClassStudents from './ClassStudents'
import ClassTimes from './ClassTimes'

export default function ClassDetails() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { user } = useAuth()
  const [editing, setEditing] = useState(false)
  const { data: tuitionClass, error, refetch } = useClass(id)

  const back = (
    <Link to=".." relative="path" className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
      <ArrowLeft className="size-4" aria-hidden />
      {t('nav.classes')}
    </Link>
  )
  if (!tuitionClass) {
    return (
      <>
        {back}
        {error ? <ErrorState error={error} onRetry={refetch} /> : <Skeleton role="status" aria-label={t('common.loading')} className="h-72 rounded-2xl" />}
      </>
    )
  }

  const { name, subject, grade, medium, teacherName, monthlyFee, enrolled, capacity, startDate, status } = tuitionClass
  const facts = [
    [t('fields.teacher'), teacherName],
    [t('fields.monthlyFee'), formatMoney(monthlyFee)],
    [t('classes.seats'), `${t('classes.seatsTaken', { taken: enrolled, capacity })}${enrolled >= capacity ? ` · ${t('classes.full')}` : ''}`],
    [t('fields.startDate'), formatDate(startDate)],
  ]
  return (
    <>
      {back}
      <PageHeader title={name} description={[subject, t('students.gradeNumber', { grade }), t(`classes.mediums.${medium}`)].join(' · ')}>
        <StatusBadge status={status} />
        <Button variant="outline" onClick={() => setEditing(true)}>
          <Pencil aria-hidden />
          {t('classes.edit')}
        </Button>
      </PageHeader>
      <div className="space-y-6">
        <dl className="grid gap-x-6 gap-y-4 rounded-2xl border bg-card p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <ClassTimes tuitionClass={tuitionClass} />
        <ClassStudents tuitionClass={tuitionClass} />
        <ClassExams classId={tuitionClass.id} base={HOME[user.role]} />
        <ClassTests classId={tuitionClass.id} base={HOME[user.role]} />
        <ClassMaterials classId={tuitionClass.id} canManage={user.role === 'OWNER'} />
      </div>
      {editing && <ClassDialog tuitionClass={tuitionClass} onClose={() => setEditing(false)} />}
    </>
  )
}

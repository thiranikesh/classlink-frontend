import { BookOpen } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useMyClasses } from '@/hooks/useMaterials'
import ClassMaterials from './ClassMaterials'

/** Teachers share files with their classes here, and students open them. */
export default function Materials() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const isTeacher = user.role === 'TEACHER'
  const [chosenId, setChosenId] = useState(null)
  const { data: classes, error, refetch } = useMyClasses()
  const selected = classes?.find(({ id }) => id === chosenId) ?? classes?.[0]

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
      <>
        <div className="mb-4 space-y-1.5">
          <Select value={String(selected.id)} onValueChange={(value) => value && setChosenId(Number(value))}>
            <SelectTrigger aria-label={t('fields.class')} className="w-full bg-card sm:w-80">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {classes.map(({ id, name, status }) => (
                <SelectItem key={id} value={String(id)}>
                  {status === 'ACTIVE' ? name : `${name} (${t(`status.${status}`)})`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">{[selected.subject, t('students.gradeNumber', { grade: selected.grade }), !isTeacher && selected.teacherName].filter(Boolean).join(' · ')}</p>
        </div>
        <ClassMaterials key={selected.id} classId={selected.id} canManage={isTeacher} />
      </>
    )
  }
  return (
    <>
      <PageHeader title={t('nav.materials')} description={t(isTeacher ? 'materials.teacherText' : 'materials.text')} />
      {content}
    </>
  )
}
